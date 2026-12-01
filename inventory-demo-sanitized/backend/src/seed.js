// backend/src/seed.js
// Run once to create default users and products:
//   node src/seed.js

import bcrypt from 'bcryptjs'
import { pool, initSchema } from './db.js'
import dotenv from 'dotenv'
dotenv.config()

async function seed() {
  await initSchema()

  // ── Users ────────────────────────────────────────────────────────────────
  const demoPassword = process.env.DEMO_PASSWORD
  if (!demoPassword) throw new Error('Set DEMO_PASSWORD before seeding')
  const users = [
    { username: 'demo_company', password: demoPassword, name: '演示公司用户', role: 'company' },
    { username: 'demo_warehouse', password: demoPassword, name: '演示仓库用户', role: 'warehouse' },
    { username: 'demo_reader', password: demoPassword, name: '演示只读用户', role: 'readonly' },
  ]

  for (const u of users) {
    const hash = await bcrypt.hash(u.password, 10)
    await pool.query(`
      INSERT INTO users (username, password, name, role)
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (username) DO NOTHING
    `, [u.username, hash, u.name, u.role])
  }
  console.log('✅ Users seeded')

  // ── Products ─────────────────────────────────────────────────────────────
  const products = [
    {
        "name": "演示成品甲",
        "spec": "1*10kg*10袋",
        "unit": "袋",
        "unit_alt1": "箱(1*10袋)",
        "unit_alt2": null,
        "type": "packed"
    },
    {
        "name": "演示成品乙",
        "spec": "1*2kg*6袋",
        "unit": "袋",
        "unit_alt1": "箱(1*6袋)",
        "unit_alt2": null,
        "type": "packed"
    },
    {
        "name": "演示原料甲",
        "spec": "1*10kg*10袋",
        "unit": "袋",
        "unit_alt1": "箱(1*10袋)",
        "unit_alt2": null,
        "type": "raw"
    }
]

  for (const p of products) {
    await pool.query(`
      INSERT INTO products (name, spec, unit, unit_alt1, unit_alt2, type)
      VALUES ($1, $2, $3, $4, $5, $6)
      ON CONFLICT DO NOTHING
    `, [p.name, p.spec, p.unit, p.unit_alt1, p.unit_alt2, p.type])
  }
  console.log('✅ Products seeded')

  await pool.end()
  console.log('✅ Seed complete')
}

seed().catch(err => { console.error(err); process.exit(1) })
