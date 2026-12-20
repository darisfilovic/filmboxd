const ListService = {
    getAll: function (onSuccess, onError) {
        RestClient.get("lists", onSuccess, onError);
    },
    getById: function (id, onSuccess, onError) {
        RestClient.get("lists/" + id, onSuccess, onError);
    },
    create: function (data, onSuccess, onError) {
        RestClient.post("lists", data, onSuccess, onError);
    },
    update: function (id, data, onSuccess, onError) {
        RestClient.put("lists/" + id, data, onSuccess, onError);
    },
    delete: function (id, onSuccess, onError) {
        RestClient.delete("lists/" + id, onSuccess, onError);
    }
};
