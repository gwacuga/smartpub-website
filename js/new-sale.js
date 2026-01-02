// new-sale.js
// Handles selling items from inventory in SmartPub

import { database } from "./firebase.js";
import { ref, update, get } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-database.js";

/**
 * Sell an item
 * @param {string} itemId - Firebase inventory key
 * @param {string} servingType - "250ml", "500ml", "half", "full", "tot"
 * @param {number} quantity - Number of servings
 */
export function sellItem(itemId, servingType, quantity = 1) {
  const itemRef = ref(database, `inventory/${itemId}`);
  
  get(itemRef).then(snapshot => {
    if (!snapshot.exists()) return alert("Item not found!");
    const item = snapshot.val();
    let remainingStock = item.stock_volume;

    switch(item.category) {
      case "Beer":
        if(item.type === "Keg") {
          const volume = parseInt(servingType); // 250 or 500 ml
          if(remainingStock < volume * quantity) return alert("Not enough stock!");
          remainingStock -= volume * quantity;
          item.sold_volume += volume * quantity;
        } else { // Bottled beer
          const volumeToDeduct = (servingType === "half") ? 0.5 : 1;
          if(remainingStock < volumeToDeduct * quantity) return alert("Not enough stock!");
          remainingStock -= volumeToDeduct * quantity;
          item.sold_volume += volumeToDeduct * quantity;
        }
        break;

      case "Spirit":
        let volumeToDeduct = 0;
        if(servingType === "tot") volumeToDeduct = 30 * quantity;
        else if(servingType === "half") volumeToDeduct = (item.size_ml / 2) * quantity;
        else if(servingType === "full") volumeToDeduct = item.size_ml * quantity;

        if(remainingStock < volumeToDeduct) return alert("Not enough stock!");
        remainingStock -= volumeToDeduct;
        item.sold_volume += volumeToDeduct;
        break;

      case "Soft":
        if(servingType !== "full") return alert("Soft drinks can only be sold full!");
        if(remainingStock < quantity) return alert("Not enough stock!");
        remainingStock -= quantity;
        item.sold_volume += quantity;
        break;

      default:
        return alert("Invalid category");
    }

    // Update Firebase
    update(itemRef, { stock_volume: remainingStock, sold_volume: item.sold_volume })
      .then(() => console.log("Sale completed"))
      .catch(err => console.error("Sell Item Error:", err));
  });
}

/**
 * Example usage:
 * sellItem("item1", "500", 2); // 2 cups from a keg (500ml)
 * sellItem("item2", "tot", 3); // 3 tots from a spirit
 * sellItem("item3", "full", 1); // 1 full soft drink bottle
 */
