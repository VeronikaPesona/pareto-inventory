// Class induk: operasi database umum (asynchronous)
class Repository {
  constructor(db, table) {
    this.db = db;
    this.table = table;
  }
  findAll() { return this.db.all(`SELECT * FROM ${this.table} ORDER BY id`); }
  findById(id) { return this.db.get(`SELECT * FROM ${this.table} WHERE id = ?`, id); }
  delete(id) { return this.db.run(`DELETE FROM ${this.table} WHERE id = ?`, id); }
}

class CategoryRepository extends Repository {
  constructor(db) { super(db, 'categories'); }
}

class ProductRepository extends Repository {
  constructor(db) { super(db, 'products'); }

  // Override (polymorphism): sertakan nama kategori dengan JOIN
  findAll() {
    return this.db.all(`SELECT p.*, c.name AS category_name FROM products p
      JOIN categories c ON c.id = p.category_id ORDER BY p.id`);
  }
  create(p) {
    return this.db.run('INSERT INTO products (category_id, name, unit_price, annual_demand) VALUES (?,?,?,?)',
      p.category_id, p.name, p.unit_price, p.annual_demand);
  }
  update(id, p) {
    return this.db.run('UPDATE products SET category_id=?, name=?, unit_price=?, annual_demand=? WHERE id=?',
      p.category_id, p.name, p.unit_price, p.annual_demand, id);
  }
}
module.exports = { CategoryRepository, ProductRepository };
