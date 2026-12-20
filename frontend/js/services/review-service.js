const ReviewService = {
    getAll: function (onSuccess, onError) {
        RestClient.get("reviews", onSuccess, onError);
    },
    getByMovie: function (movieId, onSuccess, onError) {
        RestClient.get("movies/" + movieId + "/reviews", onSuccess, onError);
    },
    create: function (data, onSuccess, onError) {
        RestClient.post("reviews", data, onSuccess, onError);
    },
    update: function (id, data, onSuccess, onError) {
        RestClient.put("reviews/" + id, data, onSuccess, onError);
    },
    delete: function (id, onSuccess, onError) {
        RestClient.delete("reviews/" + id, onSuccess, onError);
    },
    restore: function (id, onSuccess, onError) {
        RestClient.patch("reviews/" + id + "/restore", null, onSuccess, onError);
    }
};