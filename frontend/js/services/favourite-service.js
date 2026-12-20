const FavouriteService = {
    create: function (data, onSuccess, onError) {
        RestClient.post("favourites", data, onSuccess, onError);
    }
};