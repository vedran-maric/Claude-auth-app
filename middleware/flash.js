// Jednostavne "flash" poruke pohranjene u sesiji - prikažu se jednom pa se obrišu.
module.exports = function flash(req, res, next) {
  res.locals.flash = req.session.flash || null;
  delete req.session.flash;
  next();
};
