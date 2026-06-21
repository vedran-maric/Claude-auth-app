require('dotenv').config();
const path = require('path');
const express = require('express');
const session = require('express-session');

const flash = require('./middleware/flash');
const authRoutes = require('./routes/auth');
const profileRoutes = require('./routes/profile');
const adminRoutes = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 3000;
const isProduction = process.env.NODE_ENV === 'production';

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use(
  session({
    secret: process.env.SESSION_SECRET || 'change_this_secret',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: isProduction, // 'true' šalje kolačić samo preko HTTPS-a u produkciji
      maxAge: 1000 * 60 * 60 * 4 // 4 sata
    }
  })
);

app.use(flash);

app.get('/', (req, res) => {
  res.redirect(req.session.user ? '/profile' : '/login');
});

app.use(authRoutes);
app.use(profileRoutes);
app.use(adminRoutes);

// 404
app.use((req, res) => {
  res.status(404).render('error', {
    title: 'Stranica nije pronađena',
    message: 'Tražena stranica ne postoji.',
    user: req.session.user || null
  });
});

// Globalni error handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).render('error', {
    title: 'Greška na serveru',
    message: 'Došlo je do neočekivane greške. Pokušajte ponovno.',
    user: req.session.user || null
  });
});

app.listen(PORT, () => {
  console.log(`Server pokrenut na http://localhost:${PORT}`);
});
