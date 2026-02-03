const dashboardController = {
  // GET /dashboard
  show: (req, res) => {
    if (!req.session.user) {
      return res.redirect('/login');
    }

    const isNewRegistration = req.query.registered === 'true';

    res.render('dashboard/index', {
      title: 'Dashboard - UK Government',
      user: req.session.user,
      isNewRegistration
    });
  }
};

module.exports = dashboardController;
