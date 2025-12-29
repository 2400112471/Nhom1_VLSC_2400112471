module.exports = function (req, res, next) {
  if (!req.session || !req.session.user) {
    return res.redirect('/login');
  }
  req.user = req.session.user;
  next();
};
