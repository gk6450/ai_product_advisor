let raw = [];
try {
  raw = require('./skus.json');
} catch (e) {
  raw = [];
  console.warn('skus.json not found; productCatalog will use fallback sample');
}

function first(...vals) {
  for (const v of vals) {
    if (v !== undefined && v !== null && String(v).trim() !== '') return v;
  }
  return null;
}

function normalizeProduct(p, idx) {
  const idIndex = idx;
  const name = first(
    p.name,
    p.product_name,
    p.title,
  );
  const brand = first(p.brand, p.manufacturer);
  const priceRaw = first(p.price, p.cost);
  const price = priceRaw == null ? null : Number(priceRaw);
  const category = first(p.category);
  const description = first(p.description, p.summary);

  return {
    idIndex,
    name: name || null,
    brand: brand || null,
    price: price,
    category: category || null,
    description: description || null
  };
}

const catalog = (Array.isArray(raw) ? raw : []).map((p, i) => normalizeProduct(p, i));

// fallback sample if empty
if (catalog.length === 0) {
  catalog.push(
    {
      idIndex: 0,
      name: 'Adaptive Pain Management',
      brand: 'CURAPOD by litemed',
      price: 8999,
      category: 'Healthtech and Wellness',
      description: 'This device uses advanced technology to provide adaptive pain relief, targeting specific areas of discomfort for personalized therapy.'
    },
    {
      idIndex: 1,
      name: 'Electric LED Comb for Hair Therapy and Growth',
      brand: 'winston',
      price: 2098,
      category: 'Healthtech and Wellness',
      description: 'Promote hair growth and improve scalp health with this electric LED comb that uses light therapy to stimulate hair follicles.'
    },
  );
}

export default catalog;
