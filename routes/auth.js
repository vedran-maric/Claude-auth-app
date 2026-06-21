const express = require('express');
const bcrypt = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { redirectIfAuth } = require('../middleware/auth');

const router = express.Router();

const registerValidation = [
  body('username')
    .trim()
    .isLength({ min: 3, max: 20 })
    .withMessage('Korisničko ime mora imati 3-20 znakova.')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Korisničko ime smije sadržavati samo slova, brojeve i donju crtu (_).'),
  body('email').trim().isEmail().withMessage('Unesite ispravnu email adresu.').normalizeEmail(),
  body('fullName')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 100 })
    .withMessage('Ime i prezime ne smije biti duže od 100 znakova.'),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Lozinka mora imati najmanje 8 znakova.')
    .matches(/\d/)
    .withMessage('Lozinka mora sadržavati barem jedan broj.')
    .matches(/[a-zA-Z]/)
    .withMessage('Lozinka mora sadržavati barem jedno slovo.'),
  body('confirmPassword')
    .custom((value, { req }) => value === req.body.password)
    .withMessage('Lozinke se ne podudaraju.')
];

const loginValidation = [
  body('username').trim().notEmpty().withMessage('Unesite korisničko ime.'),
  body('password').notEmpty().withMessage('Unesite lozinku.')
];

router.get('/register', redirectIfAuth, (req, res) => {
  res.render('register', { title: 'Registracija', errors: [], old: {}, user: null });
});

router.post('/register', redirectIfAuth, registerValidation, (req, res) => {
  const errors = validationResult(req);
  const { username, email, fullName, password } = req.body;
  const old = { username, email, fullName };

  if (!errors.isEmpty()) {
    return res
      .status(400)
      .render('register', { title: 'Registracija', errors: errors.array(), old, user: null });
  }

  if (User.findByUsername(username)) {
    return res.status(400).render('register', {
      title: 'Registracija',
      errors: [{ msg: 'Korisničko ime je već zauzeto.' }],
      old,
      user: null
    });
  }

  if (User.findByEmail(email)) {
    return res.status(400).render('register', {
      title: 'Registracija',
      errors: [{ msg: 'Email adresa je već registrirana.' }],
      old,
      user: null
    });
  }

  // bcrypt automatski generira nasumičnu "salt" vrijednost za svaku lozinku.
  const passwordHash = bcrypt.hashSync(password, 12);
  const userId = User.create({ username, email, passwordHash, fullName });

  req.session.user = { id: userId, username, role: 'user' };
  req.session.flash = { type: 'success', message: 'Uspješno ste se registrirali! Dobrodošli.' };
  res.redirect('/profile');
});

router.get('/login', redirectIfAuth, (req, res) => {
  res.render('login', { title: 'Prijava', errors: [], old: {}, user: null });
});

router.post('/login', redirectIfAuth, loginValidation, (req, res) => {
  const errors = validationResult(req);
  const { username, password } = req.body;

  if (!errors.isEmpty()) {
    return res
      .status(400)
      .render('login', { title: 'Prijava', errors: errors.array(), old: { username }, user: null });
  }

  const dbUser = User.findByUsername(username);
  // Namjerno koristimo istu, generičku poruku za nepostojeće korisničko ime
  // i za pogrešnu lozinku, kako ne bismo otkrili koji korisnici postoje.
  const genericError = [{ msg: 'Pogrešno korisničko ime ili lozinka.' }];

  if (!dbUser) {
    return res
      .status(401)
      .render('login', { title: 'Prijava', errors: genericError, old: { username }, user: null });
  }

  const valid = bcrypt.compareSync(password, dbUser.password_hash);
  if (!valid) {
    return res
      .status(401)
      .render('login', { title: 'Prijava', errors: genericError, old: { username }, user: null });
  }

  req.session.user = { id: dbUser.id, username: dbUser.username, role: dbUser.role };
  req.session.flash = { type: 'success', message: `Dobrodošli natrag, ${dbUser.username}!` };
  res.redirect('/profile');
});

router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/login');
  });
});

module.exports = router;
