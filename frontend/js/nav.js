const Nav = {
    update: function () {
        const loggedIn = Auth.isLoggedIn();
        $(".guest-only").toggleClass("d-none", loggedIn);
        $(".auth-only").toggleClass("d-none", !loggedIn);
        $(".admin-only").toggleClass("d-none", !Auth.isAdmin());
    },
    init: function () {
        // Ask first, so an accidental click does not log the user out.
        $("#logoutLink").on("click", function (event) {
            event.preventDefault();
            ConfirmDialog.show("Log out?", "You will need to sign in again to rate films and manage your lists.", "Log out", function () {
                Auth.logout();
            });
        });
        $("#navSearchForm").on("submit", function (event) {
            event.preventDefault();
            Nav.search();
        });
        Nav.update();
    },
    // Navbar search opens the Films view with the term already typed in.
    search: function () {
        const term = $("#navSearch").val().trim();
        $("#navSearch").val("");
        if (window.location.hash === "#films") {
            $("#filmsSearch").val(term);
            FilmsView.render();
            return;
        }
        sessionStorage.setItem("filmsSearch", term);
        window.location.hash = "#films";
    }
};
