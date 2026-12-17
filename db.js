const path = require('path');
const sqlite3 = require('sqlite3');
const { open } = require('sqlite');

// Relasi one-to-many: 1 kategori memiliki banyak produk
async function initDb() {
  const db = await open({ filename: path.join(__dirname, 'inventory.db'), driver: sqlite3.Database });
  await db.exec(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE
    );
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER NOT NULL REFERENCES categories(id),
      name TEXT NOT NULL,
      unit_price INTEGER NOT NULL CHECK (unit_price > 0),
      annual_demand INTEGER NOT NULL CHECK (annual_demand >= 0)
    );`);

  // Data contoh, hanya diisi saat database masih baru
  const { total } = await db.get('SELECT COUNT(*) AS total FROM categories');
  if (total === 0) {
    for (const name of ['Bahan Baku', 'Komponen Mekanik', 'Komponen Elektrik', 'Bahan Penunjang']) {
      await db.run('INSERT INTO categories (name) VALUES (?)', name);
    }
    const samples = [
      [3, 'Motor Listrik 1 HP', 1500000, 400], [1, 'Pelat Baja 3 mm', 650000, 700],
      [2, 'Bearing 6205', 45000, 3000], [3, 'Modul PLC', 3500000, 30],
      [2, 'V-Belt', 60000, 900], [3, 'Kabel NYY (meter)', 12000, 3500],
      [4, 'Cat Industri', 85000, 350], [2, 'Baut M8', 500, 40000],
      [4, 'Oli Pelumas', 55000, 240], [4, 'Sarung Tangan', 8000, 1200]
    ];
    for (const s of samples) {
      await db.run('INSERT INTO products (category_id, name, unit_price, annual_demand) VALUES (?,?,?,?)', s);
    }
  }
  return db;
}
module.exports = initDb;
