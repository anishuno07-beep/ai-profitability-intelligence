import type { Settings, StoredWorkspace } from "./types";

/**
 * Persistence boundary. The UI only talks to this interface, so moving from
 * browser storage to Supabase means writing one new implementation
 * (see README "Connect Supabase") - no page or component changes.
 */
export interface DataRepository {
  loadWorkspace(): Promise<StoredWorkspace | null>;
  saveWorkspace(workspace: StoredWorkspace): Promise<void>;
  loadSettings(): Promise<Settings | null>;
  saveSettings(settings: Settings): Promise<void>;
  resetWorkspace(settings: Settings): Promise<void>;
}

const WORKSPACE_KEY = "api-intel:workspace:v1";
const SETTINGS_KEY = "api-intel:settings:v1";

export class StorageError extends Error {}

function read<T>(key: string): T | null {
  const raw = window.localStorage.getItem(key);
  if (raw === null) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    throw new StorageError(
      "Saved data in this browser is corrupted and could not be read. Use Settings → Data management to reset it.",
    );
  }
}

function write(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    throw new StorageError(
      "This browser could not save the data (storage is full or blocked, e.g. private mode). Your data is available until you close the tab.",
    );
  }
}

/** Default MVP implementation: data lives in this browser only. */
export const localRepository: DataRepository = {
  async loadWorkspace() {
    return read<StoredWorkspace>(WORKSPACE_KEY);
  },
  async saveWorkspace(workspace) {
    write(WORKSPACE_KEY, workspace);
  },
  async loadSettings() {
    return read<Settings>(SETTINGS_KEY);
  },
  async saveSettings(settings) {
    write(SETTINGS_KEY, settings);
  },
};
