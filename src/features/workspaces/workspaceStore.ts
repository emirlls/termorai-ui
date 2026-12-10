import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { storageKeys } from '@/shared/lib/storage';

interface WorkspaceState {
  /** The workspace (ABP tenant) the contract pages work in; null before the user picked one. */
  tenantId: string | null;
  select: (tenantId: string | null) => void;
  clear: () => void;
}

/**
 * The selected workspace is only a choice of context: the API checks an active membership on every workspace
 * request, so a stale or edited value cannot grant access.
 */
export const useWorkspaceStore = create<WorkspaceState>()(
  persist(
    (set) => ({
      tenantId: null,
      select: (tenantId) => set({ tenantId }),
      clear: () => set({ tenantId: null }),
    }),
    { name: storageKeys.workspace, storage: createJSONStorage(() => localStorage) },
  ),
);
