import { create } from "zustand";

type TabId = "dashboard" | "waterfalls" | "timeseries" | "sensitivity" | "tables";

interface UIStore {
  activeTab: TabId;
  sidebarOpen: boolean;
  setActiveTab: (tab: TabId) => void;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
}

const useUIStore = create<UIStore>()((set) => ({
  activeTab: "dashboard",
  sidebarOpen: false,

  setActiveTab: (tab: TabId) => set({ activeTab: tab }),

  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),

  setSidebarOpen: (open: boolean) => set({ sidebarOpen: open }),
}));

export { useUIStore };
export type { UIStore, TabId };
