/**
 * @module LocalSave/IndexedDBSaveStore
 * Local-first IndexedDB storage engine for campaign save slots.
 * Guarantees offline persistence, schema versioning, and prevents overwriting newer saves.
 */

import { CampaignSaveData, CURRENT_SAVE_SCHEMA_VERSION } from './SaveTypes';

const DB_NAME = 'eclipse_kingdom_of_shadows_db';
const DB_VERSION = 1;
const STORE_CAMPAIGNS = 'campaign_saves';
const FALLBACK_STORAGE_PREFIX = 'eclipse_save_slot_';

export class IndexedDBSaveStore {
  private static dbPromise: Promise<IDBDatabase> | null = null;

  private static resetConnection(): void {
    this.dbPromise = null;
  }

  private static readFallbackSlot(slotNumber: number): CampaignSaveData | null {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return null;
      const raw = window.localStorage.getItem(`${FALLBACK_STORAGE_PREFIX}${slotNumber}`);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as CampaignSaveData;
      return parsed ? this.migrateIfNeeded(parsed) : null;
    } catch {
      return null;
    }
  }

  private static writeFallbackSlot(data: CampaignSaveData): void {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return;
      window.localStorage.setItem(`${FALLBACK_STORAGE_PREFIX}${data.slotNumber}`, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors in fallback
    }
  }

  private static removeFallbackSlot(slotNumber: number): void {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return;
      window.localStorage.removeItem(`${FALLBACK_STORAGE_PREFIX}${slotNumber}`);
    } catch {
      // Ignore fallback removal errors
    }
  }

  private static openDB(): Promise<IDBDatabase> {
    if (this.dbPromise) {
      return this.dbPromise;
    }

    this.dbPromise = new Promise((resolve, reject) => {
      if (typeof window === 'undefined' || !('indexedDB' in window)) {
        reject(new Error('IndexedDB não está disponível neste ambiente.'));
        return;
      }

      try {
        const request = window.indexedDB.open(DB_NAME, DB_VERSION);

        request.onupgradeneeded = () => {
          const db = request.result;
          if (!db.objectStoreNames.contains(STORE_CAMPAIGNS)) {
            const store = db.createObjectStore(STORE_CAMPAIGNS, { keyPath: 'slotNumber' });
            store.createIndex('updatedAt', 'updatedAt', { unique: false });
            store.createIndex('userId', 'userId', { unique: false });
          }
        };

        request.onsuccess = () => {
          const db = request.result;
          db.onclose = () => {
            this.resetConnection();
          };
          db.onversionchange = () => {
            db.close();
            this.resetConnection();
          };
          resolve(db);
        };

        request.onerror = () => {
          this.resetConnection();
          reject(request.error ?? new Error('Falha ao abrir banco IndexedDB.'));
        };

        request.onblocked = () => {
          this.resetConnection();
        };
      } catch (err) {
        this.resetConnection();
        reject(err);
      }
    });

    return this.dbPromise;
  }

  private static async withStore<T>(
    mode: IDBTransactionMode,
    operation: (store: IDBObjectStore) => IDBRequest<T>
  ): Promise<T> {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const db = await this.openDB();
        if (!db.objectStoreNames.contains(STORE_CAMPAIGNS)) {
          db.close();
          this.resetConnection();
          throw new Error('Object store ausente');
        }
        return await new Promise<T>((resolve, reject) => {
          let tx: IDBTransaction;
          try {
            tx = db.transaction(STORE_CAMPAIGNS, mode);
          } catch (txErr) {
            this.resetConnection();
            reject(txErr);
            return;
          }
          const store = tx.objectStore(STORE_CAMPAIGNS);
          const req = operation(store);
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => reject(req.error);
          tx.onabort = () => {
            this.resetConnection();
            reject(tx.error ?? new Error('Transação abortada'));
          };
        });
      } catch (err) {
        this.resetConnection();
        if (attempt === 1) {
          throw err;
        }
      }
    }
    throw new Error('Falha ao executar operação no IndexedDB.');
  }

  public static async listAllSlots(): Promise<Record<number, CampaignSaveData | null>> {
    const slots: Record<number, CampaignSaveData | null> = {
      1: this.readFallbackSlot(1),
      2: this.readFallbackSlot(2),
      3: this.readFallbackSlot(3),
    };

    try {
      const records = (await this.withStore<CampaignSaveData[]>('readonly', (store) =>
        store.getAll()
      )) ?? [];

      for (const rec of records) {
        if (rec && (rec.slotNumber === 1 || rec.slotNumber === 2 || rec.slotNumber === 3)) {
          const migrated = this.migrateIfNeeded(rec);
          slots[rec.slotNumber] = migrated;
          this.writeFallbackSlot(migrated);
        }
      }
    } catch {
      // Fallback slots from localStorage are already populated above
    }

    return slots;
  }

  public static async getSlot(slotNumber: number): Promise<CampaignSaveData | null> {
    try {
      const res = await this.withStore<CampaignSaveData | undefined>('readonly', (store) =>
        store.get(slotNumber)
      );
      if (res) {
        const migrated = this.migrateIfNeeded(res);
        this.writeFallbackSlot(migrated);
        return migrated;
      }
      return this.readFallbackSlot(slotNumber);
    } catch {
      return this.readFallbackSlot(slotNumber);
    }
  }

  /**
   * Saves a campaign slot locally in IndexedDB with version protection and localStorage mirror.
   * Prevents accidental overwrite of newer revisions unless forceOverwrite is true.
   */
  public static async saveSlot(
    data: CampaignSaveData,
    options: { incrementRevision?: boolean; forceOverwrite?: boolean } = { incrementRevision: true }
  ): Promise<CampaignSaveData> {
    const existing = await this.getSlot(data.slotNumber);

    if (existing && !options.forceOverwrite) {
      const existingTime = new Date(existing.updatedAt).getTime();
      const incomingTime = new Date(data.updatedAt).getTime();

      if (existing.revision > data.revision && existingTime > incomingTime) {
        throw new Error(
          `Proteção de versão ativada: O salvamento local no espaço ${data.slotNumber} possui revisão mais recente (v${existing.revision}).`
        );
      }
    }

    const nextRevision = options.incrementRevision
      ? Math.max(existing?.revision ?? 0, data.revision) + 1
      : data.revision;

    const toSave: CampaignSaveData = {
      ...data,
      schemaVersion: CURRENT_SAVE_SCHEMA_VERSION,
      revision: nextRevision,
      updatedAt: options.incrementRevision ? new Date().toISOString() : data.updatedAt,
    };

    // Always persist to localStorage mirror immediately
    this.writeFallbackSlot(toSave);

    try {
      await this.withStore<IDBValidKey>('readwrite', (store) => store.put(toSave));
    } catch {
      // Saved in localStorage fallback if IndexedDB connection was closed by browser
    }

    return toSave;
  }

  public static async deleteSlot(slotNumber: number): Promise<void> {
    this.removeFallbackSlot(slotNumber);
    try {
      await this.withStore<undefined>('readwrite', (store) => store.delete(slotNumber));
    } catch {
      // Ignore if IndexedDB is unavailable; fallback slot is already removed
    }
  }

  private static migrateIfNeeded(record: CampaignSaveData): CampaignSaveData {
    if (!record.schemaVersion || record.schemaVersion < CURRENT_SAVE_SCHEMA_VERSION) {
      return {
        ...record,
        schemaVersion: CURRENT_SAVE_SCHEMA_VERSION,
      };
    }
    return record;
  }
}
