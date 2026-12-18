const path = require('path');
const { Sequelize, DataTypes } = require('sequelize');

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: path.join(__dirname, 'inventory.db'),
  logging: false 
});

const Category = require('./models/Category')(sequelize, DataTypes);
const Product = require('./models/Product')(sequelize, DataTypes);

Category.hasMany(Product, {
  foreignKey: 'category_id',
  onDelete: 'RESTRICT', 
  onUpdate: 'CASCADE'
});
Product.belongsTo(Category, { foreignKey: 'category_id' });

async function initDb() {
  await sequelize.authenticate();

  await sequelize.sync();

  const [catCount, prodCount] = await Promise.all([Category.count(), Product.count()]);
  if (catCount === 0) {
    await Category.bulkCreate([
      { name: 'Bahan Baku' },
      { name: 'Komponen Mekanik' },
      { name: 'Komponen Elektrik' },
      { name: 'Bahan Penunjang' }
    ]);
  }
  if (prodCount === 0) {
    await Product.bulkCreate([
      { category_id: 3, name: 'Motor Listrik 1 HP', unit_price: 1500000, annual_demand: 400 },
      { category_id: 1, name: 'Pelat Baja 3 mm', unit_price: 650000, annual_demand: 700 },
      { category_id: 2, name: 'Bearing 6205', unit_price: 45000, annual_demand: 3000 },
      { category_id: 3, name: 'Modul PLC', unit_price: 3500000, annual_demand: 30 },
      { category_id: 2, name: 'V-Belt', unit_price: 60000, annual_demand: 900 },
      { category_id: 3, name: 'Kabel NYY (meter)', unit_price: 12000, annual_demand: 3500 },
      { category_id: 4, name: 'Cat Industri', unit_price: 85000, annual_demand: 350 },
      { category_id: 2, name: 'Baut M8', unit_price: 500, annual_demand: 40000 },
      { category_id: 4, name: 'Oli Pelumas', unit_price: 55000, annual_demand: 240 },
      { category_id: 4, name: 'Sarung Tangan', unit_price: 8000, annual_demand: 1200 }
    ]);
  }

  return { Category, Product, sequelize };
}

module.exports = initDb;