const Nav = {
    update: function () {
        const loggedIn = Auth.isLoggedIn();
        $(".guest-only").toggleClass("d-none", loggedIn);
        $(".auth-only").toggleClass("d-none", !loggedIn);
        $(".admin-only").toggleClass("d-none", !Auth.isAdmin());
    },
    init: function () {
        $("#logoutLink").on("click", function () {
            Auth.logout();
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
