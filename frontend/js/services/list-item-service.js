const ListItemService = {
    create: function (data, onSuccess, onError) {
        RestClient.post("list-items", data, onSuccess, onError);
    }
};