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
        Nav.update();
    }
};
