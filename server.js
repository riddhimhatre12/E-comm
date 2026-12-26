const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
// Serve static frontend files (HTML/CSS/JS/images) from project root
app.use(express.static(__dirname));

const dataDir = path.join(__dirname, 'data');
const files = {
  subscriptions: path.join(dataDir, 'subscriptions.json'),
  cart: path.join(dataDir, 'cart.json'),
  wishlist: path.join(dataDir, 'wishlist.json'),
};

// Ensure data directory and files exist
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir);
for (const key of Object.keys(files)) {
  if (!fs.existsSync(files[key])) fs.writeFileSync(files[key], '[]', 'utf8');
}

function readJson(filePath) {
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(raw || '[]');
  } catch (e) {
    console.error('Failed to read JSON', filePath, e);
    return [];
  }
}

function writeJson(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

// Subscribe
app.post('/api/subscribe', (req, res) => {
  const { email } = req.body || {};
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ ok: false, message: 'Valid email is required' });
  }
  const list = readJson(files.subscriptions);
  if (list.find((s) => s.email.toLowerCase() === email.toLowerCase())) {
    return res.status(200).json({ ok: true, message: 'Already subscribed' });
  }
  const item = { id: Date.now().toString(), email, createdAt: new Date().toISOString() };
  list.push(item);
  writeJson(files.subscriptions, list);
  res.json({ ok: true, message: 'Subscribed successfully', item });
});

app.get('/api/subscribe', (_req, res) => {
  res.json(readJson(files.subscriptions));
});

// Cart
app.post('/api/cart', (req, res) => {
  const { productId, title, price, qty, img } = req.body || {};
  if (!title) return res.status(400).json({ ok: false, message: 'title is required' });
  const list = readJson(files.cart);
  const item = {
    id: Date.now().toString(),
    productId: productId || null,
    title,
    price: typeof price === 'number' ? price : null,
    img: typeof img === 'string' ? img : null,
    qty: Number(qty) && Number(qty) > 0 ? Number(qty) : 1,
    createdAt: new Date().toISOString(),
  };
  list.push(item);
  writeJson(files.cart, list);
  res.json({ ok: true, message: 'Added to cart', item });
});

app.get('/api/cart', (_req, res) => {
  res.json(readJson(files.cart));
});

// Update quantity
app.patch('/api/cart/:id', (req, res) => {
  const id = req.params.id;
  const { qty } = req.body || {};
  const n = Number(qty);
  if (!n || n < 1) return res.status(400).json({ ok: false, message: 'qty must be >= 1' });
  const list = readJson(files.cart);
  const i = list.findIndex((x) => x.id === id);
  if (i === -1) return res.status(404).json({ ok: false, message: 'item not found' });
  list[i].qty = n;
  writeJson(files.cart, list);
  res.json({ ok: true, item: list[i] });
});

// Remove single cart item
app.delete('/api/cart/:id', (req, res) => {
  const id = req.params.id;
  const list = readJson(files.cart);
  const filtered = list.filter((x) => x.id !== id);
  if (filtered.length === list.length) return res.status(404).json({ ok: false, message: 'item not found' });
  writeJson(files.cart, filtered);
  res.json({ ok: true });
});

// Clear cart
app.delete('/api/cart', (_req, res) => {
  writeJson(files.cart, []);
  res.json({ ok: true });
});

// Wishlist
app.post('/api/wishlist', (req, res) => {
  const { productId, title, img, price } = req.body || {};
  if (!title) return res.status(400).json({ ok: false, message: 'title is required' });
  const list = readJson(files.wishlist);
  // prevent exact duplicate titles quickly
  if (list.find((w) => w.title.toLowerCase() === title.toLowerCase())) {
    return res.status(200).json({ ok: true, message: 'Already in wishlist' });
  }
  const item = {
    id: Date.now().toString(),
    productId: productId || null,
    title,
    img: typeof img === 'string' ? img : null,
    price: typeof price === 'number' ? price : null,
    createdAt: new Date().toISOString(),
  };
  list.push(item);
  writeJson(files.wishlist, list);
  res.json({ ok: true, message: 'Added to wishlist', item });
});

app.get('/api/wishlist', (_req, res) => {
  res.json(readJson(files.wishlist));
});

// Remove single wishlist item
app.delete('/api/wishlist/:id', (req, res) => {
  const id = req.params.id;
  const list = readJson(files.wishlist);
  const filtered = list.filter((x) => x.id !== id);
  if (filtered.length === list.length) return res.status(404).json({ ok: false, message: 'item not found' });
  writeJson(files.wishlist, filtered);
  res.json({ ok: true });
});

// Health
app.get('/api/health', (_req, res) => res.json({ ok: true }));

// Default route: serve homepage
app.get('/', (_req, res) => {
  res.sendFile(path.join(__dirname, 'website.html'));
});

app.listen(PORT, () => {
  console.log(`API server running on http://localhost:${PORT}`);
});
