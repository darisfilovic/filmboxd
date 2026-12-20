const MovieService = {
    getAll: function (onSuccess, onError) {
        RestClient.get("movies", onSuccess, onError);
    },
    getById: function (id, onSuccess, onError) {
        RestClient.get("movies/" + id, onSuccess, onError);
    },
    getGenres: function (id, onSuccess, onError) {
        RestClient.get("movies/" + id + "/genres", onSuccess, onError);
    }
};