import fs from 'fs';
import path from 'path';
import os from 'os';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

let tmpDir = '';

function writeJSON(p: string, obj: any) {
  fs.writeFileSync(p, JSON.stringify(obj, null, 2), 'utf8');
}

describe('store.readDB / mutateDB', () => {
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
    const { readDB } = await import(new URL('../lib/store.ts', import.meta.url).href);
    const db = await readDB();
    expect(Array.isArray(db.services)).toBe(true);
    expect(db.services.length).toBe(2);
    const active = db.services.filter((s: any) => s.active);
    expect(active.length).toBe(1);
  });

  it('mutateDB can add a service', async () => {
    const { readDB, mutateDB } = await import(new URL('../lib/store.ts', import.meta.url).href);
    await mutateDB((db: any) => {
      db.services.push({ id: 's3', name: 'Novo', description: '', durationMin: 20, price: 30, active: true });
      return true;
    });
    const db2 = await readDB();
    const found = db2.services.find((s: any) => s.id === 's3');
    expect(found).toBeTruthy();
    expect(found.name).toBe('Novo');
  });
});
