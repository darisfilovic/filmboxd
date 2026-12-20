$(document).ready(function () {
  const app = $.spapp({
    defaultView: "home",
    templateDir: "./views/"
  });

  app.route({
    view: "home",
    onReady: function () {
      HomeView.init();
    }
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

  app.route({
    view: "films",
    onReady: function () {
      FilmsView.init();
    }
  });

  app.route({
    view: "movie",
    onReady: function () {
      MovieView.init();
    }
  });

  app.route({
    view: "lists",
    onReady: function () {
      ListsView.init();
    }
  });

  app.route({
    view: "list",
    onReady: function () {
      ListView.init();
    }
  });

  app.route({
    view: "profile",
    onReady: function () {
      ProfileView.init();
    }
  });

  app.route({
    view: "admin",
    onReady: function () {
      AdminView.init();
    }
  });
  
  app.run();
});