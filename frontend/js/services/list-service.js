const ListService = {
    getAll: function (onSuccess, onError) {
        RestClient.get("lists", onSuccess, onError);
    },
    create: function (data, onSuccess, onError) {
        RestClient.post("lists", data, onSuccess, onError);
    },
    delete: function (id, onSuccess, onError) {
        RestClient.delete("lists/" + id, onSuccess, onError);
    }
};