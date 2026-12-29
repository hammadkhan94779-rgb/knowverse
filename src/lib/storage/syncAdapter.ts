// Optional Cloud Sync Adapter Interface (P2 Architecture Readiness)
// MVP uses localStorage strictly; no backend or credentials are required.
// Plug in Firebase Firestore / Supabase / custom API later without changing UI components.

import type { KnowverseUserState } from './localStore';

export type SyncProviderStatus = 'local-only' | 'connected' | 'offline';

export interface CloudSyncAdapter {
  readonly id: string;
  readonly label: string;
  getStatus: () => SyncProviderStatus;
  pullState: () => Promise<KnowverseUserState | null>;
  pushState: (state: KnowverseUserState) => Promise<void>;
}

export const localOnlySyncAdapter: CloudSyncAdapter = {
  id: 'local-only',
  label: 'Local browser storage (no account required)',
  getStatus: () => 'local-only',
  pullState: async () => null,
  pushState: async () => {
    // No-op in MVP static-first build.
  },
};
