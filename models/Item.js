class InventoryItem {
  constructor(row) {
    this.id = row.id;
    this.name = row.name;
    this.category = row.category_name;
    this.price = row.unit_price;
    this.demand = row.annual_demand;
    this.annualValue = this.getAnnualValue();
    this.rank = 0;
    this.percent = 0;
    this.cumulative = 0;
  }
  getAnnualValue() { return this.price * this.demand; }
  get className() { return '-'; }
  getPriority() { return 'Belum diklasifikasi'; }
  getAction() { return '-'; }
}

// Inheritance + polymorphism: tiap kelas punya prioritas dan kebijakan sendiri
class ClassAItem extends InventoryItem {
  get className() { return 'A'; }
  getPriority() { return 'Prioritas Tinggi'; }
  getAction() { return 'Dahulukan pengadaan, pantau stok harian/mingguan, kontrol ketat'; }
}
class ClassBItem extends InventoryItem {
  get className() { return 'B'; }
  getPriority() { return 'Prioritas Sedang'; }
  getAction() { return 'Jadwalkan pengadaan berkala, tinjau stok bulanan'; }
}
class ClassCItem extends InventoryItem {
  get className() { return 'C'; }
  getPriority() { return 'Prioritas Rendah'; }
  getAction() { return 'Pengadaan rutin sederhana, tinjau stok per triwulan'; }
}
module.exports = { InventoryItem, ClassAItem, ClassBItem, ClassCItem };
