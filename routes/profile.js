const express = require('express');
const bcrypt = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/profile', requireAuth, (req, res) => {
  const dbUser = User.findById(req.session.user.id);
  if (!dbUser) {
    // Korisnik je obrisan u međuvremenu (npr. od strane admina) - odjavi ga.
    return req.session.destroy(() => res.redirect('/login'));
  }
  res.render('profile', {
    title: 'Profil',
    user: req.session.user,
    profile: dbUser,
    errors: [],
    passwordErrors: []
  });
});

router.post(
  '/profile',
  requireAuth,
  [
    body('email').trim().isEmail().withMessage('Unesite ispravnu email adresu.').normalizeEmail(),
    body('fullName')
      .optional({ checkFalsy: true })
      .trim()
      .isLength({ max: 100 })
      .withMessage('Ime i prezime ne smije biti duže od 100 znakova.')
  ],
  (req, res) => {
    const errors = validationResult(req);
    const dbUser = User.findById(req.session.user.id);
    const { email, fullName } = req.body;

    if (!errors.isEmpty()) {
      return res.status(400).render('profile', {
        title: 'Profil',
        user: req.session.user,
        profile: { ...dbUser, email, full_name: fullName },
        errors: errors.array(),
        passwordErrors: []
      });
    }

    const existing = User.findByEmail(email);
    if (existing && existing.id !== dbUser.id) {
      return res.status(400).render('profile', {
        title: 'Profil',
        user: req.session.user,
        profile: { ...dbUser, email, full_name: fullName },
        errors: [{ msg: 'Ta email adresa je već u upotrebi.' }],
        passwordErrors: []
      });
    }

    User.updateProfile(dbUser.id, { email, fullName });
    req.session.flash = { type: 'success', message: 'Profil je uspješno ažuriran.' };
    res.redirect('/profile');
  }
);

router.post(
  '/profile/password',
  requireAuth,
  [
    body('currentPassword').notEmpty().withMessage('Unesite trenutnu lozinku.'),
    body('newPassword')
      .isLength({ min: 8 })
      .withMessage('Nova lozinka mora imati najmanje 8 znakova.')
      .matches(/\d/)
      .withMessage('Nova lozinka mora sadržavati barem jedan broj.')
      .matches(/[a-zA-Z]/)
      .withMessage('Nova lozinka mora sadržavati barem jedno slovo.'),
    body('confirmNewPassword')
      .custom((value, { req }) => value === req.body.newPassword)
      .withMessage('Nove lozinke se ne podudaraju.')
  ],
  (req, res) => {
    const errors = validationResult(req);
    const dbUser = User.findById(req.session.user.id);

    if (!errors.isEmpty()) {
      return res.status(400).render('profile', {
        title: 'Profil',
        user: req.session.user,
        profile: dbUser,
        errors: [],
        passwordErrors: errors.array()
      });
    }

    const valid = bcrypt.compareSync(req.body.currentPassword, dbUser.password_hash);
    if (!valid) {
      return res.status(400).render('profile', {
        title: 'Profil',
        user: req.session.user,
        profile: dbUser,
        errors: [],
        passwordErrors: [{ msg: 'Trenutna lozinka nije ispravna.' }]
      });
    }

    const newHash = bcrypt.hashSync(req.body.newPassword, 12);
    User.updatePassword(dbUser.id, newHash);
    req.session.flash = { type: 'success', message: 'Lozinka je uspješno promijenjena.' };
    res.redirect('/profile');
  }
);

module.exports = router;
