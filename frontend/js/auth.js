const Auth = {
    getToken: function () {
        return localStorage.getItem("token");
    },
    getUser: function () {
        const user = localStorage.getItem("user");
        return user ? JSON.parse(user) : null;
    },
    isLoggedIn: function () {
        return Auth.getToken() !== null;
    },
    isAdmin: function () {
        const user = Auth.getUser();
        return user !== null && user.role === "admin";
    },
    save: function (token, user) {
        localStorage.setItem("token", token);
        localStorage.setItem("user", JSON.stringify(user));
        Nav.update();
    },
    clear: function () {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        Nav.update();
    },
    login: function (email, password, onSuccess, onError) {
        RestClient.post("auth/login", { email: email, password: password }, function (response) {
            Auth.save(response.token, response.user);
            if (onSuccess) onSuccess(response.user);
        }, onError);
    },
    logout: function () {
        Auth.clear();
        window.location.hash = "#login";
    },
    register: function (userName, email, password, onSuccess, onError) {
        RestClient.post("auth/register", { user_name: userName, email: email, password: password }, onSuccess, onError);
    }
};