const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const dataDir = path.join(__dirname, 'data');
const usersFile = path.join(dataDir, 'users.json');

if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
if (!fs.existsSync(usersFile)) fs.writeFileSync(usersFile, '[]', 'utf8');

function readUsers() {
  try { return JSON.parse(fs.readFileSync(usersFile, 'utf8')); }
  catch { return []; }
}
function saveUsers(users) {
  fs.writeFileSync(usersFile, JSON.stringify(users, null, 2), 'utf8');
}

app.set('view engine', 'pug');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({
  secret: process.env.SESSION_SECRET || 'replace-this-development-secret',
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, maxAge: 1000 * 60 * 60 }
}));

function requireLogin(req, res, next) {
  if (!req.session.user) return res.redirect('/login');
  next();
}

app.get('/', (req, res) => {
  if (req.session.user) return res.redirect('/dashboard');
  res.redirect('/login');
});

app.get('/signup', (req, res) => res.render('signup', { title: 'Create Account', error: null }));
app.post('/signup', async (req, res) => {
  const username = (req.body.username || '').trim();
  const password = req.body.password || '';
  if (username.length < 3 || password.length < 6) {
    return res.status(400).render('signup', { title: 'Create Account', error: 'Username must be at least 3 characters and password at least 6 characters.' });
  }
  const users = readUsers();
  if (users.some(user => user.username.toLowerCase() === username.toLowerCase())) {
    return res.status(409).render('signup', { title: 'Create Account', error: 'This username is already registered. Please log in.' });
  }
  const hashedPassword = await bcrypt.hash(password, 10);
  users.push({ username, password: hashedPassword });
  saveUsers(users);
  req.session.user = { username };
  res.redirect('/dashboard');
});

app.get('/login', (req, res) => {
  if (req.session.user) return res.redirect('/dashboard');
  res.render('login', { title: 'Login', error: null });
});
app.post('/login', async (req, res) => {
  const username = (req.body.username || '').trim();
  const password = req.body.password || '';
  const user = readUsers().find(item => item.username.toLowerCase() === username.toLowerCase());
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).render('login', { title: 'Login', error: 'Invalid username or password.' });
  }
  req.session.regenerate(err => {
    if (err) return res.status(500).send('Could not create session. Please try again.');
    req.session.user = { username: user.username };
    res.redirect('/dashboard');
  });
});

app.get('/dashboard', requireLogin, (req, res) => {
  res.render('dashboard', { title: 'Dashboard', username: req.session.user.username });
});
app.post('/logout', requireLogin, (req, res) => {
  req.session.destroy(err => {
    if (err) return res.status(500).send('Could not log out. Please try again.');
    res.clearCookie('connect.sid');
    res.redirect('/login');
  });
});

app.listen(PORT, () => console.log(`Authentication app running at http://localhost:${PORT}`));
