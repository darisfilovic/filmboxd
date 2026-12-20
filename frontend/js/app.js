$(document).ready(function () {
  const app = $.spapp({
    defaultView: "home",
    templateDir: "./views/"
  });

  app.route({
    view: "login",
    onReady: function () {
      LoginView.init();
    }
  });

  app.route({
    view: "register",
    onReady: function () {
      RegisterView.init();
    }
  });
  Nav.init();
  app.run();
});