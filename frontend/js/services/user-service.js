const UserService = {
    getAll: function (onSuccess, onError) {
        RestClient.get("users", onSuccess, onError);
    },
    update: function (id, data, onSuccess, onError) {
        RestClient.put("users/" + id, data, onSuccess, onError);
    },
    delete: function (id, onSuccess, onError) {
        RestClient.delete("users/" + id, onSuccess, onError);
    },
    restore: function (id, onSuccess, onError) {
        RestClient.patch("users/" + id + "/restore", null, onSuccess, onError);
    }
};
