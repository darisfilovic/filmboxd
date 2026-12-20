const ListItemService = {
    getAll: function (onSuccess, onError) {
        RestClient.get("list-items", onSuccess, onError);
    },
    create: function (data, onSuccess, onError) {
        RestClient.post("list-items", data, onSuccess, onError);
    }
};