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
  { id: 1, name: "Milk", location: "fridge", shelf: "top", expiryDate: "2025-05-10", daysLeft: 1, emoji: "🥛" },
  { id: 2, name: "Yellow Cheese", location: "fridge", shelf: "middle", expiryDate: "2025-05-13", daysLeft: 4, emoji: "🧀" },
  { id: 3, name: "Butter", location: "fridge", shelf: "top", expiryDate: "2025-05-21", daysLeft: 12, emoji: "🧈" },
  { id: 4, name: "Tomatoes", location: "fridge", shelf: "bottom", expiryDate: "2025-05-11", daysLeft: 2, emoji: "🍅" },
  { id: 5, name: "Cucumber", location: "fridge", shelf: "bottom", expiryDate: "2025-05-14", daysLeft: 5, emoji: "🥒" },
  { id: 6, name: "Onion", location: "fridge", shelf: "bottom", expiryDate: "2025-05-23", daysLeft: 14, emoji: "🧅" },
  { id: 7, name: "Achid", location: "fridge", shelf: "middle", expiryDate: "2025-05-11", daysLeft: 2, emoji: "🍞" },
  { id: 8, name: "Eggs", location: "fridge", shelf: "middle", expiryDate: "2025-05-19", daysLeft: 10, emoji: "🥚" },
  
  { id: 9, name: "Pasta", location: "pantry", shelf: "middle", expiryDate: "2025-11-05", daysLeft: 180, emoji: "🍝" },
  { id: 10, name: "White Rice", location: "pantry", shelf: "bottom", expiryDate: "2025-09-05", daysLeft: 120, emoji: "🍚" },
  { id: 11, name: "Basmati", location: "pantry", shelf: "bottom", expiryDate: "2025-11-25", daysLeft: 200, emoji: "🌾" },
  { id: 12, name: "Canned Corn", location: "pantry", shelf: "top", expiryDate: "2025-06-08", daysLeft: 30, emoji: "🌽" },
  { id: 13, name: "Canned Tuna", location: "pantry", shelf: "top", expiryDate: "2025-05-14", daysLeft: 5, emoji: "🐟" },
  { id: 14, name: "Chickpeas", location: "pantry", shelf: "middle", expiryDate: "2025-07-08", daysLeft: 60, emoji: "🧆" },
  { id: 15, name: "Olive Oil", location: "pantry", shelf: "bottom", expiryDate: "2025-08-07", daysLeft: 90, emoji: "🫒" },
  { id: 16, name: "Sugar", location: "pantry", shelf: "top", expiryDate: "2026-03-05", daysLeft: 300, emoji: "🧂" },
];

const initialReceipts: Receipt[] = [
  { id: 1, receiptNumber: "RC-001", storeName: "Rami Levy", totalPrice: 142.50, date: "2025-05-08", time: "14:30", itemCount: 12 },
  { id: 2, receiptNumber: "RC-002", storeName: "Shufersal", totalPrice: 89.90, date: "2025-05-05", time: "09:15", itemCount: 8 },
  { id: 3, receiptNumber: "RC-003", storeName: "Yochananof", totalPrice: 210.00, date: "2025-05-01", time: "18:45", itemCount: 24 },
  { id: 4, receiptNumber: "RC-004", storeName: "Rami Levy", totalPrice: 67.30, date: "2025-04-28", time: "11:20", itemCount: 5 },
  { id: 5, receiptNumber: "RC-005", storeName: "Victory", totalPrice: 155.80, date: "2025-04-20", time: "16:05", itemCount: 15 },
  { id: 6, receiptNumber: "RC-006", storeName: "Shufersal", totalPrice: 99.20, date: "2025-04-15", time: "10:30", itemCount: 9 },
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
      name: 'fresh-check-storage',
      partialize: (state) => ({ 
        groceryItems: state.groceryItems, 
        storageItems: state.storageItems,
        receipts: state.receipts,
        history: state.history
      }),
    }
  )
);
