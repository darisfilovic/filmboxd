const MovieGenreService = {
    create: function (movieId, genreId, onSuccess, onError) {
        RestClient.post("movie-genres", { movie_id: movieId, genre_id: genreId }, onSuccess, onError);
    },
    delete: function (movieId, genreId, onSuccess, onError) {
        RestClient.delete("movie-genres/" + movieId + "/" + genreId, onSuccess, onError);
    }
};
