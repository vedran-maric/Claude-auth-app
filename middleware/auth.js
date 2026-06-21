// Propušta zahtjev samo ako je korisnik prijavljen.
function requireAuth(req, res, next) {
  if (!req.session.user) {
    req.session.flash = {
      type: 'error',
      message: 'Morate biti prijavljeni za pristup ovoj stranici.'
    };
    return res.redirect('/login');
  }
  next();
}

// Propušta zahtjev samo ako je korisnik prijavljen I ima ulogu 'admin'.
// Mora se koristiti nakon requireAuth.
function requireAdmin(req, res, next) {
  if (!req.session.user || req.session.user.role !== 'admin') {
    return res.status(403).render('error', {
      title: 'Pristup odbijen',
      message: 'Nemate administratorska prava za pristup ovoj stranici.',
      user: req.session.user || null
    });
  }
  next();
}

// Ako je korisnik već prijavljen, preusmjeri ga s login/register stranica na profil.
function redirectIfAuth(req, res, next) {
  if (req.session.user) {
    return res.redirect('/profile');
  }
  next();
}

module.exports = { requireAuth, requireAdmin, redirectIfAuth };
