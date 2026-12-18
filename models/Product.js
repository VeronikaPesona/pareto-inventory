module.exports = (sequelize, DataTypes) => {
  const Product = sequelize.define('Product', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    category_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: { notNull: { msg: 'Kategori wajib dipilih' } }
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: { notEmpty: { msg: 'Nama produk wajib diisi' } } // pengganti NOT NULL
    },
    unit_price: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: { min: { args: [1], msg: 'Harga satuan harus > 0' } } // pengganti CHECK
    },
    annual_demand: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: { min: { args: [0], msg: 'Permintaan tahunan tidak boleh negatif' } }
    }
  }, {
    tableName: 'products',
    timestamps: false
  });
  return Product;
};