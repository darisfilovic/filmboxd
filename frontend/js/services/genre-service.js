const GenreService = {
    getAll: function (onSuccess, onError) {
        RestClient.get("genres", onSuccess, onError);
    },
    getMovies: function (genreId, onSuccess, onError) {
        RestClient.get("genres/" + genreId + "/movies", onSuccess, onError);
    },
    create: function (data, onSuccess, onError) {
        RestClient.post("genres", data, onSuccess, onError);
    },
    update: function (id, data, onSuccess, onError) {
        RestClient.put("genres/" + id, data, onSuccess, onError);
    },
    delete: function (id, onSuccess, onError) {
        RestClient.delete("genres/" + id, onSuccess, onError);
    },
    restore: function (id, onSuccess, onError) {
        RestClient.patch("genres/" + id + "/restore", null, onSuccess, onError);
    }
};
