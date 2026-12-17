const { ClassAItem, ClassBItem, ClassCItem } = require('./Item');

// Merge Sort: O(n log n), stabil
function mergeSort(arr, compare) {
  if (arr.length <= 1) return [...arr];
  const mid = Math.floor(arr.length / 2);
  const left = mergeSort(arr.slice(0, mid), compare);
  const right = mergeSort(arr.slice(mid), compare);
  const result = [];
  let i = 0, j = 0;
  while (i < left.length && j < right.length) {
    result.push(compare(left[i], right[j]) <= 0 ? left[i++] : right[j++]);
  }
  return result.concat(left.slice(i), right.slice(j));
}

class ParetoAnalyzer {
  static SORTERS = {
    rank: (a, b) => a.rank - b.rank,
    name: (a, b) => a.name.localeCompare(b.name, 'id'),
    category: (a, b) => a.category.localeCompare(b.category, 'id'),
    price: (a, b) => a.price - b.price,
    demand: (a, b) => a.demand - b.demand,
    value: (a, b) => a.annualValue - b.annualValue
  };

  constructor(rows, limitA = 80, limitB = 95) {
    this.rows = rows;
    this.limitA = limitA;
    this.limitB = limitB;
    this.total = rows.reduce((sum, r) => sum + r.unit_price * r.annual_demand, 0);
  }

  classify() {
    const value = r => r.unit_price * r.annual_demand;
    const ordered = mergeSort(this.rows, (a, b) => value(b) - value(a));
    let running = 0;
    return ordered.map((row, index) => {
      // Kelas ditentukan dari kumulatif SEBELUM item ini,
      // sehingga item yang melewati batas tetap masuk kelas tersebut
      const before = running * 100;
      running += value(row);
      let ItemClass = ClassCItem;
      if (value(row) > 0 && before < this.limitA * this.total) ItemClass = ClassAItem;
      else if (value(row) > 0 && before < this.limitB * this.total) ItemClass = ClassBItem;

      const item = new ItemClass(row);
      item.rank = index + 1;
      item.percent = this.total ? item.annualValue / this.total * 100 : 0;
      item.cumulative = this.total ? running / this.total * 100 : 0;
      return item;
    });
  }

  summarize(items) {
    return ['A', 'B', 'C'].map(cls => {
      const group = items.filter(i => i.className === cls);
      const value = group.reduce((s, i) => s + i.annualValue, 0);
      return {
        cls, count: group.length, value,
        itemPercent: items.length ? group.length / items.length * 100 : 0,
        valuePercent: this.total ? value / this.total * 100 : 0
      };
    });
  }

  static sort(items, key, order) {
    const compare = ParetoAnalyzer.SORTERS[key] || ParetoAnalyzer.SORTERS.rank;
    const direction = order === 'desc' ? -1 : 1;
    return mergeSort(items, (a, b) => direction * compare(a, b));
  }
}
module.exports = ParetoAnalyzer;
