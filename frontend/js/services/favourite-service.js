const FavouriteService = {
    getByUser: function (userId, onSuccess, onError) {
        RestClient.get("users/" + userId + "/favourites", onSuccess, onError);
    },
    create: function (data, onSuccess, onError) {
        RestClient.post("favourites", data, onSuccess, onError);
    },
    delete: function (id, onSuccess, onError) {
        RestClient.delete("favourites/" + id, onSuccess, onError);
    }
};