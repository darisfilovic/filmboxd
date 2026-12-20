const ListItemService = {
    getAll: function (onSuccess, onError) {
        RestClient.get("list-items", onSuccess, onError);
    },
    getByList: function (listId, onSuccess, onError) {
        RestClient.get("lists/" + listId + "/items", onSuccess, onError);
    },
    create: function (data, onSuccess, onError) {
        RestClient.post("list-items", data, onSuccess, onError);
    },
    delete: function (id, onSuccess, onError) {
        RestClient.delete("list-items/" + id, onSuccess, onError);
    }
};
