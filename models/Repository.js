class Repository {
  constructor(db, model) {
    this.db = db;
    this.model = model;
  }

  async findAll() {
    return this.model.findAll();
  }

  async findById(id) {
    return this.model.findByPk(id);
  }

  async create(data) {
    return this.model.create(data);
  }

  async update(id, data) {
    const [affectedRows] = await this.model.update(data, { where: { id } });
    return affectedRows > 0;
  }

  async delete(id) {
    return (await this.model.destroy({ where: { id } })) > 0;
  }
}

/** Operasi kategori — hanya perlu findAll di UI saat ini, sisanya diwarisi. */
class CategoryRepository extends Repository {
  constructor(db) {
    super(db, db.Category);
  }
}

/**
 * Operasi produk — override findAll() agar hasil JOIN-nya berbentuk objek
 * datar dengan category_name, SAMA seperti hasil raw SQL sebelumnya
 * (POLYMORPHISM: subclass mengubah perilaku method milik induk).
 */
class ProductRepository extends Repository {
  constructor(db) {
    super(db, db.Product);
  }

  async findAll() {
    const rows = await this.model.findAll({
      include: { model: this.db.Category, attributes: ['name'] } // LEFT JOIN categories
    });

    return rows.map((row) => {
      const obj = row.toJSON(); // instance Sequelize -> objek biasa (aman untuk EJS)
      obj.category_name = obj.Category ? obj.Category.name : null;
      delete obj.Category; // hapus properti bersarang bawaan include
      return obj;
    });
  }
}

module.exports = { Repository, CategoryRepository, ProductRepository };