// inventory.js
// Handles adding, updating, and fetching inventory in SmartPub
// 🔒 RULE: ALL STOCK IS STORED IN MILLILITERS (ML)

import { database } from "./firebase.js";
import {
  ref,
  push,
  update,
  onValue,
  get
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-database.js";

/**
 * Add a new inventory item
 * IMPORTANT:
 * - stock_volume MUST already be in ML
 * - volume = bottle size OR keg/barrel size in ML
 */
export function addInventoryItem(item) {
  if (typeof item.stock_volume !== "number") {
    console.error("❌ stock_volume must be in ML");
    return;
  }

  if (typeof item.volume !== "number") {
    console.error("❌ volume (unit_volume) must be in ML");
    return;
  }

  const inventoryRef = ref(database, "inventory");

  push(inventoryRef, {
    ...item,
    createdAt: Date.now(),
    sold_volume: 0,
    active: item.active ?? true
  })
    .then(() => console.log("✅ Inventory item added (ML-based)"))
    .catch(err => console.error("Add Inventory Error:", err));
}

/**
 * Update stock volume (RESTOCKING)
 * @param {string} itemId - Firebase inventory key
 * @param {number} addedVolumeMl - volume in ML to ADD
 */
export function updateStock(itemId, addedVolumeMl) {
  if (!itemId || typeof addedVolumeMl !== "number") {
    console.error("❌ updateStock requires itemId and ML amount");
    return;
  }

  const itemRef = ref(database, `inventory/${itemId}`);

  get(itemRef)
    .then(snapshot => {
      if (!snapshot.exists()) return console.error("❌ Inventory item not found");

      const item = snapshot.val();
      const currentStock = Number(item.stock_volume) || 0;
      const newStock = currentStock + addedVolumeMl;

      update(itemRef, {
        stock_volume: newStock,
        lastRestockedAt: Date.now()
      });
    })
    .catch(err => console.error("Update Stock Error:", err));
}

/**
 * Deduct stock AFTER SALE
 * @param {string} itemId
 * @param {number} soldVolumeMl - TOTAL ML SOLD
 */
export function deductStock(itemId, soldVolumeMl) {
  if (!itemId || typeof soldVolumeMl !== "number") {
    console.error("❌ deductStock requires itemId and ML amount");
    return;
  }

  const itemRef = ref(database, `inventory/${itemId}`);

  get(itemRef)
    .then(snapshot => {
      if (!snapshot.exists()) return console.error("❌ Inventory item not found");

      const item = snapshot.val();
      const currentStock = Number(item.stock_volume) || 0;
      const newStock = Math.max(currentStock - soldVolumeMl, 0);

      update(itemRef, {
        stock_volume: newStock,
        sold_volume: (item.sold_volume || 0) + soldVolumeMl,
        lastSoldAt: Date.now()
      });
    })
    .catch(err => console.error("Deduct Stock Error:", err));
}

/**
 * Fetch all inventory items (REAL-TIME)
 * @param {function} callback
 */
export function fetchInventory(callback) {
  const inventoryRef = ref(database, "inventory");
  onValue(inventoryRef, snapshot => callback(snapshot.val() || {}));
}

/**
 * Convert ML to display bottles + remainder
 * (UI ONLY — NEVER STORE THIS)
 * @param {number} stock_volume - total ML in stock
 * @param {number} unit_volume - ML per bottle
 */
export function formatBottleStock(stock_volume, unit_volume) {
  if (!unit_volume) return `${stock_volume} ml`;

  const fullBottles = Math.floor(stock_volume / unit_volume);
  const remainderMl = stock_volume % unit_volume;

  return `${fullBottles} full bottle${fullBottles !== 1 ? "s" : ""} + ${remainderMl} ml`;
}

/**
 * Convert ML to display kegs/barrels + remainder
 * (UI ONLY — NEVER STORE THIS)
 * @param {number} stock_volume - total ML in stock
 * @param {number} barrel_volume - ML per barrel
 */
export function formatKegStock(stock_volume, barrel_volume) {
  if (!barrel_volume) return `${stock_volume} ml`;

  const fullBarrels = Math.floor(stock_volume / barrel_volume);
  const remainderMl = stock_volume % barrel_volume;

  return `${fullBarrels} full barrel${fullBarrels !== 1 ? "s" : ""} + ${remainderMl} ml`;
}
