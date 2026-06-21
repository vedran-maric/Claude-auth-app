const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/admin', requireAuth, requireAdmin, (req, res) => {
  const users = User.findAll();
  res.render('admin', { title: 'Administracija', user: req.session.user, users });
});

router.post(
  '/admin/users/:id/role',
  requireAuth,
  requireAdmin,
  [body('role').isIn(['user', 'admin']).withMessage('Nevažeća uloga.')],
  (req, res) => {
    const targetId = Number(req.params.id);
    const errors = validationResult(req);

    if (!errors.isEmpty() || !Number.isInteger(targetId)) {
      req.session.flash = { type: 'error', message: 'Nevažeći zahtjev.' };
      return res.redirect('/admin');
    }

    const target = User.findById(targetId);
    if (!target) {
      req.session.flash = { type: 'error', message: 'Korisnik nije pronađen.' };
      return res.redirect('/admin');
    }

    // Zaštita da uvijek ostane barem jedan administrator u sustavu.
    if (target.role === 'admin' && req.body.role === 'user' && User.countAdmins() <= 1) {
      req.session.flash = {
        type: 'error',
        message: 'Ne možete ukloniti zadnjeg preostalog administratora.'
      };
      return res.redirect('/admin');
    }

    User.updateRole(targetId, req.body.role);

    // Ako admin mijenja svoju vlastitu ulogu, ažuriraj i trenutnu sesiju.
    if (req.session.user.id === targetId) {
      req.session.user.role = req.body.role;
    }

    req.session.flash = {
      type: 'success',
      message: `Uloga korisnika "${target.username}" je ažurirana.`
    };
    res.redirect('/admin');
  }
);

router.post('/admin/users/:id/delete', requireAuth, requireAdmin, (req, res) => {
  const targetId = Number(req.params.id);

  if (!Number.isInteger(targetId)) {
    req.session.flash = { type: 'error', message: 'Nevažeći zahtjev.' };
    return res.redirect('/admin');
  }

  const target = User.findById(targetId);
  if (!target) {
    req.session.flash = { type: 'error', message: 'Korisnik nije pronađen.' };
    return res.redirect('/admin');
  }

  if (target.role === 'admin' && User.countAdmins() <= 1) {
    req.session.flash = {
      type: 'error',
      message: 'Ne možete obrisati zadnjeg preostalog administratora.'
    };
    return res.redirect('/admin');
  }

  if (req.session.user.id === targetId) {
    req.session.flash = {
      type: 'error',
      message: 'Ne možete obrisati vlastiti račun s ove stranice.'
    };
    return res.redirect('/admin');
  }

  User.delete(targetId);
  req.session.flash = { type: 'success', message: `Korisnik "${target.username}" je obrisan.` };
  res.redirect('/admin');
});

module.exports = router;
