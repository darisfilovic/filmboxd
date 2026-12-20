const GenreService = {
    getAll: function (onSuccess, onError) {
        RestClient.get("genres", onSuccess, onError);
    },
    getMovies: function (genreId, onSuccess, onError) {
        RestClient.get("genres/" + genreId + "/movies", onSuccess, onError);  // GET /backend/genres/1/movies
    }
};