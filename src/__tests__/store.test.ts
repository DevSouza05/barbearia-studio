import fs from 'fs';
import path from 'path';
import os from 'os';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import type { DB } from '../lib/types';

let tmpDir = '';

function writeJSON(p: string, obj: object) {
  fs.writeFileSync(p, JSON.stringify(obj, null, 2), 'utf8');
}

describe('store.readDB', () => {
  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bs-test-'));
    const db = {
      barbers: [],
      services: [
        { id: 's1', name: 'Serviço 1', description: '', durationMin: 30, price: 50, active: true },
        { id: 's2', name: 'Serviço 2', description: '', durationMin: 40, price: 80, active: false },
      ],
      appointments: [],
    };
    const dataDir = path.join(tmpDir, 'data');
    fs.mkdirSync(dataDir, { recursive: true });
    writeJSON(path.join(dataDir, 'db.json'), db);

    // mock process.cwd to point to a directory containing data/db.json
    vi.spyOn(process, 'cwd').mockReturnValue(tmpDir);
  });

  afterEach(() => {
    try {
      vi.restoreAllMocks();
      fs.rmSync(tmpDir, { recursive: true, force: true });
    } catch {}
  });

  it('readDB reads the db.json from cwd', async () => {
    const store = await import(new URL('../lib/store.ts', import.meta.url).href) as typeof import('../lib/store');
    const db: DB = await store.readDB();
    expect(Array.isArray(db.services)).toBe(true);
    expect(db.services.length).toBe(2);
    const active = db.services.filter((service) => service.active);
    expect(active.length).toBe(1);
  });

  it('readDB does not modify the source file', async () => {
    const dataPath = path.join(tmpDir, 'data', 'db.json');
    const before = fs.readFileSync(dataPath, 'utf8');
    const store = await import(new URL('../lib/store.ts', import.meta.url).href) as typeof import('../lib/store');
    await store.readDB();
    expect(fs.readFileSync(dataPath, 'utf8')).toBe(before);
  });

  it('writeDB persists the database', async () => {
    const store = await import(new URL('../lib/store.ts', import.meta.url).href) as typeof import('../lib/store');
    const db: DB = {
      barbers: [],
      services: [],
      appointments: [],
    };
    await store.writeDB(db);
    expect(store.readDB()).resolves.toEqual(db);
  });
});
