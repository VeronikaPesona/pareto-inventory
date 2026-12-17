const path = require('path');
const express = require('express');
const layouts = require('express-ejs-layouts');
const initDb = require('./db');
const { CategoryRepository, ProductRepository } = require('./models/Repository');
const ParetoAnalyzer = require('./models/ParetoAnalyzer');

const app = express();
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.set('layout', 'layout');
app.use(layouts);
app.use(express.urlencoded({ extended: false }));
app.locals.rupiah = n => 'Rp ' + Number(n).toLocaleString('id-ID');

const wrap = fn => (req, res, next) => fn(req, res, next).catch(next);

function validate(body, categories) {
  const data = {
    name: String(body.name || '').trim(),
    category_id: Number(body.category_id),
    unit_price: Number(body.unit_price),
    annual_demand: body.annual_demand === '' ? NaN : Number(body.annual_demand)
  };
  const errors = [];
  if (!data.name) errors.push('Nama produk wajib diisi.');
  if (!categories.some(c => c.id === data.category_id)) errors.push('Pilih kategori yang tersedia.');
  if (!Number.isInteger(data.unit_price) || data.unit_price <= 0) errors.push('Harga harus bilangan bulat lebih dari 0.');
  if (!Number.isInteger(data.annual_demand) || data.annual_demand < 0) errors.push('Permintaan harus bilangan bulat minimal 0.');
  return { data, errors };
}

async function start() {
  const db = await initDb();
  const products = new ProductRepository(db);
  const categories = new CategoryRepository(db);

  async function showForm(res, { product = {}, editId = null, errors = [] } = {}) {
    const [list, cats] = await Promise.all([products.findAll(), categories.findAll()]);
    res.status(errors.length ? 400 : 200)
      .render('form', { title: 'Form Input', list, cats, product, editId, errors });
  }

  app.get('/', wrap(async (req, res) => {
    const [list, cats] = await Promise.all([products.findAll(), categories.findAll()]);
    res.render('home', { title: 'Home', productCount: list.length, categoryCount: cats.length,
      total: new ParetoAnalyzer(list).total });
  }));

  // CREATE + READ
  app.get('/products', wrap(async (req, res) => showForm(res)));
  app.post('/products', wrap(async (req, res) => {
    const { data, errors } = validate(req.body, await categories.findAll());
    if (errors.length) return showForm(res, { product: data, errors });
    await products.create(data);
    res.redirect('/products');
  }));

  // UPDATE
  app.get('/products/:id/edit', wrap(async (req, res) => {
    const product = await products.findById(req.params.id);
    if (!product) return res.status(404).send('Produk tidak ditemukan');
    await showForm(res, { product, editId: product.id });
  }));
  app.post('/products/:id', wrap(async (req, res) => {
    const { data, errors } = validate(req.body, await categories.findAll());
    if (errors.length) return showForm(res, { product: data, editId: req.params.id, errors });
    await products.update(req.params.id, data);
    res.redirect('/products');
  }));

  // DELETE
  app.post('/products/:id/delete', wrap(async (req, res) => {
    await products.delete(req.params.id);
    res.redirect('/products');
  }));

  // RESULTS: klasifikasi, filter, dan sorting
  app.get('/results', wrap(async (req, res) => {
    let limitA = Number(req.query.limitA || 80);
    let limitB = Number(req.query.limitB || 95);
    let warning = '';
    if (!(limitA > 0 && limitA < limitB && limitB < 100)) {
      warning = 'Batas harus memenuhi 0 < A < B < 100. Dipakai nilai 80 dan 95.';
      limitA = 80; limitB = 95;
    }
    const query = { limitA, limitB, sort: req.query.sort || 'rank',
      order: req.query.order || 'asc', cls: req.query.cls || '' };

    const analyzer = new ParetoAnalyzer(await products.findAll(), limitA, limitB);
    const classified = analyzer.classify();
    // Filter & sorting hanya mengubah tampilan, bukan hasil klasifikasi
    const filtered = query.cls ? classified.filter(i => i.className === query.cls) : classified;

    res.render('results', { title: 'Hasil Analisis', query, warning,
      items: ParetoAnalyzer.sort(filtered, query.sort, query.order),
      summary: analyzer.summarize(classified) });
  }));

  app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).send('Terjadi kesalahan pada server.');
  });
  app.listen(3000, () => console.log('Buka http://localhost:3000'));
}

start().catch(err => { console.error(err); process.exit(1); });
