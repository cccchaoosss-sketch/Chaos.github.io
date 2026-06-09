const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;
const JWT_SECRET = 'pixelpals_secret_key_2026';
const DB_FILE = path.join(__dirname, 'db.json');

/* ===== JSON File DB ===== */
function readDB() {
  try { return JSON.parse(fs.readFileSync(DB_FILE, 'utf8')); }
  catch (e) { return { users: [], pets: [], idCounter: 1 }; }
}
function writeDB(db) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
}

/* ===== Middleware ===== */
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

/* ===== Auth Middleware ===== */
function authMiddleware(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer '))
    return res.status(401).json({ error: '未登录' });
  try {
    req.userId = jwt.verify(header.split(' ')[1], JWT_SECRET).userId;
    next();
  } catch (err) {
    return res.status(401).json({ error: '登录已过期' });
  }
}

/* ===== Auth Routes ===== */
app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ error: '用户名和密码不能为空' });
    if (password.length < 6) return res.status(400).json({ error: '密码至少6位' });

    const db = readDB();
    if (db.users.find(u => u.username === username))
      return res.status(409).json({ error: '用户名已被注册' });

    const hash = await bcrypt.hash(password, 10);
    const user = { _id: String(db.idCounter++), username, password: hash, createdAt: new Date().toISOString() };
    db.users.push(user);
    writeDB(db);

    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user._id, username: user.username } });
  } catch (err) { res.status(500).json({ error: '服务器错误' }); }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ error: '用户名和密码不能为空' });

    const db = readDB();
    const user = db.users.find(u => u.username === username);
    if (!user) return res.status(401).json({ error: '用户名或密码错误' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ error: '用户名或密码错误' });

    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user._id, username: user.username } });
  } catch (err) { res.status(500).json({ error: '服务器错误' }); }
});

app.get('/api/auth/me', authMiddleware, (req, res) => {
  const db = readDB();
  const user = db.users.find(u => u._id === req.userId);
  if (!user) return res.status(404).json({ error: '用户不存在' });
  res.json({ user: { id: user._id, username: user.username } });
});

/* ===== Pet Routes ===== */
app.get('/api/pets', authMiddleware, (req, res) => {
  const db = readDB();
  const pets = db.pets.filter(p => p.userId === req.userId);
  res.json({ pets });
});

app.post('/api/pets/adopt', authMiddleware, (req, res) => {
  const { petIndex, name, breed, emoji } = req.body;
  if (petIndex === undefined) return res.status(400).json({ error: '缺少宠物信息' });

  const db = readDB();
  const existing = db.pets.find(p => p.userId === req.userId && p.petIndex === petIndex);
  if (existing) return res.json({ pet: existing });

  const pet = {
    _id: String(db.idCounter++), userId: req.userId, petIndex,
    name, breed, emoji, level: 1, exp: 0, hp: 100, fullness: 50,
    happiness: 50,
    playStreak: 0, adoptedAt: new Date().toISOString()
  };
  db.pets.push(pet);
  writeDB(db);
  res.json({ pet });
});

app.put('/api/pets/:id', authMiddleware, (req, res) => {
  const db = readDB();
  const pet = db.pets.find(p => p._id === req.params.id && p.userId === req.userId);
  if (!pet) return res.status(404).json({ error: '宠物不存在' });

  const { level, exp, hp, fullness, happiness, playStreak } = req.body;
  if (level !== undefined) pet.level = level;
  if (exp !== undefined) pet.exp = exp;
  if (hp !== undefined) pet.hp = hp;
  if (fullness !== undefined) pet.fullness = fullness;
  if (happiness !== undefined) pet.happiness = happiness;
  if (playStreak !== undefined) pet.playStreak = playStreak;
  writeDB(db);
  res.json({ pet });
});

/* ===== Serve Frontend ===== */
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'cyberpet.html')));

/* ===== Start ===== */
app.listen(PORT, () => console.log('[PixelPals] http://localhost:' + PORT));
