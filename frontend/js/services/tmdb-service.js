const TmdbService = {
    search: function (query, onSuccess, onError) {
        RestClient.get("tmdb/search?q=" + encodeURIComponent(query), onSuccess, onError);
    },
    getMovie: function (tmdbId, onSuccess, onError) {
        RestClient.get("tmdb/movies/" + tmdbId, onSuccess, onError);
    }
};
