$(document).ready(function () {
  // Several requests can fail at once (e.g. 401 on a page that loads 3 things); show each message only once.
  toastr.options.preventDuplicates = true;
  toastr.options.positionClass = "toast-bottom-right";
  toastr.options.timeOut = 3500;
  // toastr inserts messages as HTML by default; messages can contain user names, so show them as text.
  toastr.options.escapeHtml = true;

  // Without this the browser can keep showing an old copy of a view (views are loaded with AJAX GET).
  $.ajaxSetup({ cache: false });

  ConfirmDialog.init();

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