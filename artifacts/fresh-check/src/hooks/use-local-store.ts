import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { 
  GroceryItem, 
  StorageItem, 
  Receipt, 
  HistoryEntry 
} from '@workspace/api-client-react/src/generated/api.schemas';

// Using types from generated schema to maintain contract fidelity,
// but implementing entirely in local state as requested.

interface AppState {
  // Grocery List
  groceryItems: GroceryItem[];
  addGroceryItem: (item: Omit<GroceryItem, 'id'>) => void;
  toggleGroceryItem: (id: number) => void;
  clearCheckedGrocery: () => void;
  markAllGrocery: () => void;

  // Storage
  storageItems: StorageItem[];
  addStorageItem: (item: Omit<StorageItem, 'id'>) => void;
  updateStorageItemDays: (id: number, daysLeft: number) => void;
  updateStorageItemExpiry: (id: number, expiryDate: string, daysLeft: number) => void;
  removeStorageItem: (id: number) => void;

  // Receipts
  receipts: Receipt[];
  addReceipt: (receipt: Omit<Receipt, 'id'>) => void;

  // History
  history: HistoryEntry[];
  
  // UI State
  isSidebarOpen: boolean;
  setSidebarOpen: (isOpen: boolean) => void;
}

const initialGroceryItems: GroceryItem[] = [
  { id: 1, name: "Cheese", checked: false, estimatedPrice: 15.90, emoji: "🧀" },
  { id: 2, name: "Milk", checked: true, estimatedPrice: 6.50, emoji: "🥛" },
  { id: 3, name: "Bread", checked: false, estimatedPrice: 12.00, emoji: "🍞" },
  { id: 4, name: "Eggs", checked: false, estimatedPrice: 14.90, emoji: "🥚" },
  { id: 5, name: "Tomatoes", checked: true, estimatedPrice: 6.40, emoji: "🍅" },
];

const initialStorageItems: StorageItem[] = [
  { id: 1, name: "Milk", location: "fridge", shelf: "top", expiryDate: "2025-05-10", daysLeft: 1, emoji: "🥛", estimatedPrice: 3.50 },
  { id: 2, name: "Yellow Cheese", location: "fridge", shelf: "middle", expiryDate: "2025-05-13", daysLeft: 4, emoji: "🧀", estimatedPrice: 7.90 },
  { id: 3, name: "Butter", location: "fridge", shelf: "top", expiryDate: "2025-05-21", daysLeft: 12, emoji: "🧈", estimatedPrice: 4.20 },
  { id: 4, name: "Tomatoes", location: "fridge", shelf: "bottom", expiryDate: "2025-05-11", daysLeft: 2, emoji: "🍅", estimatedPrice: 2.80 },
  { id: 5, name: "Cucumber", location: "fridge", shelf: "bottom", expiryDate: "2025-05-14", daysLeft: 5, emoji: "🥒", estimatedPrice: 1.50 },
  { id: 6, name: "Onion", location: "fridge", shelf: "bottom", expiryDate: "2025-05-23", daysLeft: 14, emoji: "🧅", estimatedPrice: 1.20 },
  { id: 7, name: "Sourdough", location: "fridge", shelf: "middle", expiryDate: "2025-05-11", daysLeft: 2, emoji: "🍞", estimatedPrice: 5.00 },
  { id: 8, name: "Eggs", location: "fridge", shelf: "middle", expiryDate: "2025-05-19", daysLeft: 10, emoji: "🥚", estimatedPrice: 6.50 },

  { id: 9, name: "Pasta", location: "pantry", shelf: "middle", expiryDate: "2025-11-05", daysLeft: 180, emoji: "🍝", estimatedPrice: 2.50 },
  { id: 10, name: "White Rice", location: "pantry", shelf: "bottom", expiryDate: "2025-09-05", daysLeft: 120, emoji: "🍚", estimatedPrice: 3.80 },
  { id: 11, name: "Basmati", location: "pantry", shelf: "bottom", expiryDate: "2025-11-25", daysLeft: 200, emoji: "🌾", estimatedPrice: 4.90 },
  { id: 12, name: "Canned Corn", location: "pantry", shelf: "top", expiryDate: "2025-06-08", daysLeft: 30, emoji: "🌽", estimatedPrice: 1.80 },
  { id: 13, name: "Canned Tuna", location: "pantry", shelf: "top", expiryDate: "2025-05-14", daysLeft: 5, emoji: "🐟", estimatedPrice: 2.20 },
  { id: 14, name: "Chickpeas", location: "pantry", shelf: "middle", expiryDate: "2025-07-08", daysLeft: 60, emoji: "🧆", estimatedPrice: 2.00 },
  { id: 15, name: "Olive Oil", location: "pantry", shelf: "bottom", expiryDate: "2025-08-07", daysLeft: 90, emoji: "🫒", estimatedPrice: 8.50 },
  { id: 16, name: "Sugar", location: "pantry", shelf: "top", expiryDate: "2026-03-05", daysLeft: 300, emoji: "🧂", estimatedPrice: 1.60 },
];

const initialReceipts: Receipt[] = [
  // March 2026
  { id: 1,  receiptNumber: "RC-001", storeName: "Yochananof", totalPrice: 295.00, date: "2026-03-19", time: "14:19", itemCount: 3 },
  { id: 2,  receiptNumber: "RC-002", storeName: "Victory",    totalPrice: 282.00, date: "2026-03-19", time: "08:42", itemCount: 4 },
  { id: 3,  receiptNumber: "RC-003", storeName: "Rami Levy",  totalPrice: 151.00, date: "2026-03-07", time: "19:25", itemCount: 7 },
  { id: 4,  receiptNumber: "RC-004", storeName: "Yochananof", totalPrice: 234.00, date: "2026-03-01", time: "13:18", itemCount: 8 },
  // February 2026
  { id: 5,  receiptNumber: "RC-005", storeName: "Shufersal",  totalPrice: 178.50, date: "2026-02-24", time: "11:05", itemCount: 14 },
  { id: 6,  receiptNumber: "RC-006", storeName: "Victory",    totalPrice: 312.00, date: "2026-02-18", time: "17:30", itemCount: 22 },
  { id: 7,  receiptNumber: "RC-007", storeName: "Rami Levy",  totalPrice: 88.40,  date: "2026-02-10", time: "09:55", itemCount: 6 },
  { id: 8,  receiptNumber: "RC-008", storeName: "Yochananof", totalPrice: 195.60, date: "2026-02-03", time: "15:20", itemCount: 11 },
  // January 2026
  { id: 9,  receiptNumber: "RC-009", storeName: "Shufersal",  totalPrice: 223.00, date: "2026-01-28", time: "13:40", itemCount: 18 },
  { id: 10, receiptNumber: "RC-010", storeName: "Mega",        totalPrice: 144.80, date: "2026-01-20", time: "10:15", itemCount: 9 },
  { id: 11, receiptNumber: "RC-011", storeName: "Victory",    totalPrice: 267.30, date: "2026-01-12", time: "16:50", itemCount: 16 },
  { id: 12, receiptNumber: "RC-012", storeName: "Rami Levy",  totalPrice: 91.50,  date: "2026-01-05", time: "08:30", itemCount: 5 },
  // December 2025
  { id: 13, receiptNumber: "RC-013", storeName: "Yochananof", totalPrice: 345.00, date: "2025-12-27", time: "11:00", itemCount: 20 },
  { id: 14, receiptNumber: "RC-014", storeName: "Victory",    totalPrice: 188.50, date: "2025-12-15", time: "14:45", itemCount: 12 },
  { id: 15, receiptNumber: "RC-015", storeName: "Shufersal",  totalPrice: 137.20, date: "2025-12-08", time: "09:20", itemCount: 8 },
  // November 2025
  { id: 16, receiptNumber: "RC-016", storeName: "Rami Levy",  totalPrice: 204.00, date: "2025-11-22", time: "17:10", itemCount: 15 },
  { id: 17, receiptNumber: "RC-017", storeName: "Victory",    totalPrice: 156.80, date: "2025-11-10", time: "12:35", itemCount: 10 },
  { id: 18, receiptNumber: "RC-018", storeName: "Shufersal",  totalPrice: 89.40,  date: "2025-11-04", time: "10:05", itemCount: 6 },
  // October 2025
  { id: 19, receiptNumber: "RC-019", storeName: "Yochananof", totalPrice: 278.00, date: "2025-10-25", time: "13:00", itemCount: 17 },
  { id: 20, receiptNumber: "RC-020", storeName: "Mega",        totalPrice: 112.60, date: "2025-10-14", time: "11:25", itemCount: 7 },
  // September 2025
  { id: 21, receiptNumber: "RC-021", storeName: "Victory",    totalPrice: 231.50, date: "2025-09-20", time: "16:00", itemCount: 13 },
  { id: 22, receiptNumber: "RC-022", storeName: "Rami Levy",  totalPrice: 145.00, date: "2025-09-08", time: "09:40", itemCount: 9 },
  // August 2025
  { id: 23, receiptNumber: "RC-023", storeName: "Shufersal",  totalPrice: 198.30, date: "2025-08-19", time: "14:15", itemCount: 14 },
  { id: 24, receiptNumber: "RC-024", storeName: "Victory",    totalPrice: 167.00, date: "2025-08-06", time: "10:50", itemCount: 11 },
  // July 2025
  { id: 25, receiptNumber: "RC-025", storeName: "Yochananof", totalPrice: 289.00, date: "2025-07-22", time: "12:30", itemCount: 19 },
  { id: 26, receiptNumber: "RC-026", storeName: "Rami Levy",  totalPrice: 103.70, date: "2025-07-09", time: "09:10", itemCount: 7 },
  // June 2025
  { id: 27, receiptNumber: "RC-027", storeName: "Shufersal",  totalPrice: 174.50, date: "2025-06-18", time: "15:30", itemCount: 12 },
  { id: 28, receiptNumber: "RC-028", storeName: "Victory",    totalPrice: 222.00, date: "2025-06-05", time: "11:45", itemCount: 15 },
  // May 2025
  { id: 29, receiptNumber: "RC-029", storeName: "Rami Levy",  totalPrice: 142.50, date: "2025-05-08", time: "14:30", itemCount: 12 },
  { id: 30, receiptNumber: "RC-030", storeName: "Shufersal",  totalPrice: 89.90,  date: "2025-05-05", time: "09:15", itemCount: 8 },
  // April 2025
  { id: 31, receiptNumber: "RC-031", storeName: "Victory",    totalPrice: 155.80, date: "2025-04-20", time: "16:05", itemCount: 15 },
  { id: 32, receiptNumber: "RC-032", storeName: "Shufersal",  totalPrice: 99.20,  date: "2025-04-15", time: "10:30", itemCount: 9 },
  // March 2025
  { id: 33, receiptNumber: "RC-033", storeName: "Yochananof", totalPrice: 261.00, date: "2025-03-25", time: "13:00", itemCount: 16 },
  { id: 34, receiptNumber: "RC-034", storeName: "Rami Levy",  totalPrice: 118.40, date: "2025-03-10", time: "10:20", itemCount: 8 },
];

const initialHistory: HistoryEntry[] = initialReceipts.map(r => ({
  id: r.id,
  storeName: r.storeName,
  receiptNumber: r.receiptNumber,
  date: r.date,
  time: r.time,
  amount: r.totalPrice,
  itemCount: r.itemCount || 0
}));

export const useLocalStore = create<AppState>()(
  persist(
    (set) => ({
      groceryItems: initialGroceryItems,
      addGroceryItem: (item) => set((state) => ({ 
        groceryItems: [...state.groceryItems, { ...item, id: Date.now() }] 
      })),
      toggleGroceryItem: (id) => set((state) => ({
        groceryItems: state.groceryItems.map(item => 
          item.id === id ? { ...item, checked: !item.checked } : item
        )
      })),
      clearCheckedGrocery: () => set((state) => ({
        groceryItems: state.groceryItems.filter(item => !item.checked)
      })),
      markAllGrocery: () => set((state) => ({
        groceryItems: state.groceryItems.map(item => ({ ...item, checked: true }))
      })),

      storageItems: initialStorageItems,
      addStorageItem: (item) => set((state) => ({
        storageItems: [...state.storageItems, { ...item, id: Date.now() }]
      })),
      updateStorageItemDays: (id, daysLeft) => set((state) => ({
        storageItems: state.storageItems.map(item =>
          item.id === id ? { ...item, daysLeft } : item
        )
      })),
      updateStorageItemExpiry: (id, expiryDate, daysLeft) => set((state) => ({
        storageItems: state.storageItems.map(item =>
          item.id === id ? { ...item, expiryDate, daysLeft } : item
        )
      })),
      removeStorageItem: (id) => set((state) => ({
        storageItems: state.storageItems.filter(item => item.id !== id)
      })),

      receipts: initialReceipts,
      addReceipt: (receipt) => set((state) => ({
        receipts: [{ ...receipt, id: Date.now() }, ...state.receipts]
      })),

      history: initialHistory,
      
      isSidebarOpen: false,
      setSidebarOpen: (isOpen) => set({ isSidebarOpen: isOpen }),
    }),
    {
      name: 'fresh-check-storage-v3',
      partialize: (state) => ({ 
        groceryItems: state.groceryItems, 
        storageItems: state.storageItems,
        receipts: state.receipts,
        history: state.history
      }),
    }
  )
);
