import { create } from "zustand";

interface GameStore {
  nearbyBuilding: string | null;
  gameReady: boolean;
  isTransitioning: boolean;
  transitionTarget: string | null;
  transitionName: string | null;
  lastPlayerX: number | null;
  lastPlayerY: number | null;
  messageBoardOpen: boolean;
  npcDialogOpen: boolean;
  npcDialogName: string;
  npcDialogText: string;

  setNearbyBuilding: (id: string | null) => void;
  setGameReady: (ready: boolean) => void;
  startTransition: (route: string, name: string) => void;
  endTransition: () => void;
  savePlayerPosition: (x: number, y: number) => void;
  openMessageBoard: () => void;
  closeMessageBoard: () => void;
  openNpcDialog: (name: string, text: string) => void;
  closeNpcDialog: () => void;
}

export const useGameStore = create<GameStore>((set) => ({
  nearbyBuilding: null,
  gameReady: false,
  isTransitioning: false,
  transitionTarget: null,
  transitionName: null,
  lastPlayerX: null,
  lastPlayerY: null,
  messageBoardOpen: false,
  npcDialogOpen: false,
  npcDialogName: "",
  npcDialogText: "",

  setNearbyBuilding: (id) => set({ nearbyBuilding: id }),
  setGameReady: (ready) => set({ gameReady: ready }),
  startTransition: (route, name) =>
    set({
      isTransitioning: true,
      transitionTarget: route,
      transitionName: name,
    }),
  endTransition: () =>
    set({
      isTransitioning: false,
      transitionTarget: null,
      transitionName: null,
    }),
  savePlayerPosition: (x, y) => set({ lastPlayerX: x, lastPlayerY: y }),
  openMessageBoard: () => set({ messageBoardOpen: true }),
  closeMessageBoard: () => set({ messageBoardOpen: false }),
  openNpcDialog: (name, text) => set({ npcDialogOpen: true, npcDialogName: name, npcDialogText: text }),
  closeNpcDialog: () => set({ npcDialogOpen: false }),
}));
