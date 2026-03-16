import { db, groceryItemsTable, storageItemsTable, receiptsTable } from "@workspace/db";

async function seed() {
  console.log("Seeding database...");

  await db.delete(groceryItemsTable);
  await db.delete(storageItemsTable);
  await db.delete(receiptsTable);

  await db.insert(groceryItemsTable).values([
    { name: "Cheese", checked: false, estimatedPrice: 12.50, emoji: "🧀" },
    { name: "Milk", checked: false, estimatedPrice: 6.90, emoji: "🥛" },
    { name: "Bread", checked: false, estimatedPrice: 8.50, emoji: "🍞" },
    { name: "Eggs", checked: true, estimatedPrice: 14.90, emoji: "🥚" },
    { name: "Tomatoes", checked: false, estimatedPrice: 9.90, emoji: "🍅" },
  ]);

  await db.insert(storageItemsTable).values([
    { name: "Milk", location: "fridge", shelf: "top", expiryDate: "01/04/2026", daysLeft: 1, quantity: 1, emoji: "🥛", estimatedPrice: 6.90 },
    { name: "Yellow Cheese", location: "fridge", shelf: "top", expiryDate: "05/04/2026", daysLeft: 4, quantity: 1, emoji: "🧀", estimatedPrice: 12.50 },
    { name: "Butter", location: "fridge", shelf: "top", expiryDate: "13/04/2026", daysLeft: 12, quantity: 1, emoji: "🧈", estimatedPrice: 9.90 },
    { name: "Tomatoes", location: "fridge", shelf: "middle", expiryDate: "03/04/2026", daysLeft: 2, quantity: 3, emoji: "🍅", estimatedPrice: 8.90 },
    { name: "Cucumber", location: "fridge", shelf: "middle", expiryDate: "06/04/2026", daysLeft: 5, quantity: 1, emoji: "🥒", estimatedPrice: 4.50 },
    { name: "Onion", location: "fridge", shelf: "middle", expiryDate: "15/04/2026", daysLeft: 14, quantity: 2, emoji: "🧅", estimatedPrice: 3.90 },
    { name: "Achid", location: "fridge", shelf: "bottom", expiryDate: "03/04/2026", daysLeft: 2, quantity: 1, emoji: "🍬", estimatedPrice: 7.90 },
    { name: "Eggs", location: "fridge", shelf: "bottom", expiryDate: "11/04/2026", daysLeft: 10, quantity: 6, emoji: "🥚", estimatedPrice: 14.90 },
    { name: "Pasta", location: "pantry", shelf: "top", expiryDate: "18/09/2026", daysLeft: 180, quantity: 2, emoji: "🍝", estimatedPrice: 5.90 },
    { name: "White Rice", location: "pantry", shelf: "top", expiryDate: "29/07/2026", daysLeft: 120, quantity: 1, emoji: "🍚", estimatedPrice: 8.90 },
    { name: "Basmati", location: "pantry", shelf: "top", expiryDate: "17/10/2026", daysLeft: 200, quantity: 1, emoji: "🌾", estimatedPrice: 12.90 },
    { name: "Canned Tuna", location: "pantry", shelf: "middle", expiryDate: "01/05/2026", daysLeft: 30, quantity: 3, emoji: "🐟", estimatedPrice: 6.50 },
    { name: "Canned Corn", location: "pantry", shelf: "middle", expiryDate: "06/04/2026", daysLeft: 5, quantity: 1, emoji: "🌽", estimatedPrice: 4.90 },
    { name: "Chickpeas", location: "pantry", shelf: "middle", expiryDate: "01/06/2026", daysLeft: 60, quantity: 2, emoji: "🫘", estimatedPrice: 5.90 },
    { name: "Olive Oil", location: "pantry", shelf: "bottom", expiryDate: "29/06/2026", daysLeft: 90, quantity: 1, emoji: "🫒", estimatedPrice: 28.90 },
    { name: "Sugar", location: "pantry", shelf: "bottom", expiryDate: "27/11/2026", daysLeft: 300, quantity: 1, emoji: "🍬", estimatedPrice: 6.90 },
  ]);

  await db.insert(receiptsTable).values([
    { receiptNumber: "RC-001", storeName: "Rami Levy", totalPrice: 142.50, date: "23/02/2026", time: "10:32", itemCount: 12 },
    { receiptNumber: "RC-002", storeName: "Shufersal", totalPrice: 89.90, date: "22/02/2026", time: "14:15", itemCount: 8 },
    { receiptNumber: "RC-003", storeName: "Yochananof", totalPrice: 210.00, date: "21/02/2026", time: "09:45", itemCount: 15 },
    { receiptNumber: "RC-004", storeName: "Rami Levy", totalPrice: 67.30, date: "20/02/2026", time: "18:20", itemCount: 6 },
    { receiptNumber: "RC-005", storeName: "Victory", totalPrice: 155.80, date: "19/02/2026", time: "12:00", itemCount: 11 },
    { receiptNumber: "RC-006", storeName: "Shufersal", totalPrice: 99.20, date: "18/02/2026", time: "16:40", itemCount: 9 },
    { receiptNumber: "RC-007", storeName: "Victory", totalPrice: 228.00, date: "14/03/2026", time: "15:05", itemCount: 7 },
    { receiptNumber: "RC-008", storeName: "Shufersal", totalPrice: 105.00, date: "11/03/2026", time: "15:58", itemCount: 8 },
    { receiptNumber: "RC-009", storeName: "Mega", totalPrice: 238.00, date: "03/03/2026", time: "08:42", itemCount: 12 },
  ]);

  console.log("Seed complete!");
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
