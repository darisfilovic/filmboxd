const Auth = {
    getToken: function () {
        return localStorage.getItem("token");
    },
    clear: function () {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
    }
};