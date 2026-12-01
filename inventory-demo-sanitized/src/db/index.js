// src/db/index.js
// IndexedDB data layer using the `idb` library.
// Pure JS — works identically in Vue and React.

import { openDB as idbOpen } from 'idb'

const DB_NAME    = 'syntheticInventoryDemoDB'
const DB_VERSION = 1

let _db = null

export async function getDB() {
  if (_db) return _db
  _db = await idbOpen(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains('products')) {
        db.createObjectStore('products', { keyPath: 'id', autoIncrement: true })
      }
      if (!db.objectStoreNames.contains('purchase_orders')) {
        const s = db.createObjectStore('purchase_orders', { keyPath: 'id', autoIncrement: true })
        s.createIndex('status', 'status')
      }
      if (!db.objectStoreNames.contains('inbound')) {
        db.createObjectStore('inbound', { keyPath: 'id', autoIncrement: true })
      }
      if (!db.objectStoreNames.contains('sales_orders')) {
        const s = db.createObjectStore('sales_orders', { keyPath: 'id', autoIncrement: true })
        s.createIndex('status', 'status')
      }
      if (!db.objectStoreNames.contains('outbound')) {
        db.createObjectStore('outbound', { keyPath: 'id', autoIncrement: true })
      }
      if (!db.objectStoreNames.contains('processing')) {
        db.createObjectStore('processing', { keyPath: 'id', autoIncrement: true })
      }
      if (!db.objectStoreNames.contains('inventory_ledger')) {
        const s = db.createObjectStore('inventory_ledger', { keyPath: 'id', autoIncrement: true })
        s.createIndex('productId', 'productId')
        s.createIndex('batchNo',   'batchNo')
      }
    },
  })
  return _db
}

export async function getAll(store) {
  const db = await getDB()
  return db.getAll(store)
}

export async function getById(store, id) {
  const db = await getDB()
  return db.get(store, id)
}

export async function addRecord(store, data) {
  const db = await getDB()
  return db.add(store, { ...data, createdAt: new Date().toISOString() })
}

export async function updateRecord(store, data) {
  const db = await getDB()
  return db.put(store, data)
}

export async function getLiveStock(productId, batchNo) {
  const db  = await getDB()
  const all = await db.getAllFromIndex('inventory_ledger', 'productId', productId)
  return all
    .filter(r => r.batchNo === batchNo)
    .reduce((sum, r) => sum + r.qtyChange, 0)
}

export async function getAllStock() {
  const db  = await getDB()
  const all = await db.getAll('inventory_ledger')
  const map = {}
  for (const r of all) {
    const key = `${r.productId}||${r.batchNo}`
    if (!map[key]) map[key] = { productId: r.productId, batchNo: r.batchNo, qty: 0, productName: r.productName }
    map[key].qty += r.qtyChange
  }
  return Object.values(map).map(r => ({ ...r, qty: Math.round(r.qty) }))
}

export async function writeLedger({ productId, productName, batchNo, type, qtyChange, refNo, note }) {
  return addRecord('inventory_ledger', { productId, productName, batchNo, type, qtyChange, refNo, note: note || '' })
}

// ── Seed demo data on first run ──────────────────────────────────────────────
export async function seedIfEmpty() {
  const db       = await getDB()
  const existing = await db.getAll('products')
  if (existing.length > 0) return

  const tx1 = db.transaction('products', 'readwrite')
  await Promise.all([
    {
        "id": 1,
        "name": "演示成品甲",
        "spec": "1*10kg*10袋",
        "unit": "袋",
        "unitAlt1": "箱(1*10袋)",
        "unitAlt2": null,
        "type": "packed"
    },
    {
        "id": 2,
        "name": "演示成品乙",
        "spec": "1*2kg*6袋",
        "unit": "袋",
        "unitAlt1": "箱(1*6袋)",
        "unitAlt2": null,
        "type": "packed"
    },
    {
        "id": 3,
        "name": "演示原料甲",
        "spec": "1*10kg*10袋",
        "unit": "袋",
        "unitAlt1": "箱(1*10袋)",
        "unitAlt2": null,
        "type": "raw"
    }
].map(p => tx1.store.put(p)))
  await tx1.done

  // No opening stock — start from zero, enter synthetic demo data via purchase orders
}

// ── Utility ──────────────────────────────────────────────────────────────────
export function genNo(prefix) {
  const d = new Date().toISOString().slice(0, 10).replace(/-/g, '')
  return `${prefix}-${d}-${Math.floor(Math.random() * 9000 + 1000)}`
}
