const ListService = {
    getAll: function (onSuccess, onError) {
        RestClient.get("lists", onSuccess, onError);
    }
};