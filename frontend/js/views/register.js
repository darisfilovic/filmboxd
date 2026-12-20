const RegisterView = {
    init: function () {
        $("#registerForm").off("submit").on("submit", function (event) {
            event.preventDefault();
            const userName = $("#registerUsername").val().trim();
            const email = $("#registerEmail").val().trim();
            const password = $("#registerPassword").val();
            const password2 = $("#registerPassword2").val();

            if (password !== password2) {
                toastr.error("Passwords do not match");
                return;
            }
            Auth.register(userName, email, password, function () {
                toastr.success("Account created. Please sign in.");
                window.location.hash = "#login";
            });
        });
    }
};