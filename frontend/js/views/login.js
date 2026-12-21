const LoginView = {
    init: function () {
        $("#loginForm").off("submit").on("submit", function (event) {
            event.preventDefault();
            const email = $("#loginEmail").val().trim();
            const password = $("#loginPassword").val();
            Auth.login(email, password, function (user) {
                toastr.success("Welcome, " + user.user_name);
                window.location.hash = "#home";
            });
        });
    }
};