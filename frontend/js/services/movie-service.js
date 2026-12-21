const MovieService = {
    getAll: function (onSuccess, onError) {
        RestClient.get("movies", onSuccess, onError);
    },
    getById: function (id, onSuccess, onError) {
        RestClient.get("movies/" + id, onSuccess, onError);
    },
    getGenres: function (id, onSuccess, onError) {
        RestClient.get("movies/" + id + "/genres", onSuccess, onError);
    },
    create: function (data, onSuccess, onError) {
        RestClient.post("movies", data, onSuccess, onError);
    },
    update: function (id, data, onSuccess, onError) {
        RestClient.put("movies/" + id, data, onSuccess, onError);
    },
    delete: function (id, onSuccess, onError) {
        RestClient.delete("movies/" + id, onSuccess, onError);
    },
    restore: function (id, onSuccess, onError) {
        RestClient.patch("movies/" + id + "/restore", null, onSuccess, onError);
    }
};
