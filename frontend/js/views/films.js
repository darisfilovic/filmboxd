const FilmsView = {
    movies: [],
    genreMovieIds: null,

    init: function () {
        FilmsView.genreMovieIds = null;
        $("#filmsSearch").val(sessionStorage.getItem("filmsSearch") || "");
        sessionStorage.removeItem("filmsSearch");
        // The home page can open Films with a sort order or a genre already chosen.
        if (sessionStorage.getItem("filmsSort")) {
            $("#filmsSort").val(sessionStorage.getItem("filmsSort"));
            sessionStorage.removeItem("filmsSort");
        }
        FilmsView.loadGenres();
        FilmsView.loadMovies();
        $("#filmsSearch").off("input").on("input", FilmsView.render);
        $("#filmsSort").off("change").on("change", FilmsView.render);
        $("#filmsGenre").off("change").on("change", FilmsView.onGenreChange);
    },

    loadGenres: function () {
        GenreService.getAll(function (genres) {
            const select = $("#filmsGenre");
            select.find("option:not(:first)").remove();
            genres.forEach(function (genre) {
                select.append($("<option>").val(genre.id).text(genre.name));
            });
            select.val("");
        });
    },

    loadMovies: function () {
        MovieService.getAll(function (movies) {
            FilmsView.movies = movies;
            FilmsView.render();
        });
    },

    onGenreChange: function () {
        const genreId = $("#filmsGenre").val();
        if (genreId === "") {
            FilmsView.genreMovieIds = null;
            FilmsView.render();
            return;
        }
        GenreService.getMovies(genreId, function (list) {
            FilmsView.genreMovieIds = list.map(function (movie) { return movie.id; });
            FilmsView.render();
        });
    },

    // Sorts the array in place. "added" = newest id first, like the home page.
    sort: function (movies, order) {
        movies.sort(function (a, b) {
            if (order === "title") {
                return a.title.localeCompare(b.title);
            }
            if (order === "year-desc") {
                return Number(b.release_year) - Number(a.release_year) || a.title.localeCompare(b.title);
            }
            if (order === "year-asc") {
                return Number(a.release_year) - Number(b.release_year) || a.title.localeCompare(b.title);
            }
            return Number(b.id) - Number(a.id);
        });
    },

    render: function () {
        const term = $("#filmsSearch").val().trim().toLowerCase();
        const filtered = FilmsView.movies.filter(function (movie) {
            const matchesTitle = movie.title.toLowerCase().includes(term);
            const matchesGenre = FilmsView.genreMovieIds === null || FilmsView.genreMovieIds.includes(movie.id);
            return matchesTitle && matchesGenre;
        });
        FilmsView.sort(filtered, $("#filmsSort").val());
        $("#filmsCount").text(filtered.length + (filtered.length === 1 ? " film" : " films"));

        const grid = $("#filmsGrid").empty();
        filtered.forEach(function (movie) {
            let poster;                                          // ovo će biti <img> ili <div>
            if (movie.poster_url) {                              // film ima pravi poster
                poster = $("<img>").addClass("fb-poster").attr("src", movie.poster_url).attr("alt", movie.title);
            } else {                                             // nema postera: nacrtaj kutiju s naslovom (nema vanjskog zahtjeva)
                poster = $("<div>").addClass("fb-poster d-flex align-items-center justify-content-center text-center text-secondary bg-body-secondary p-2 small").text(movie.title);
            }
            const link = $("<a>").addClass("text-decoration-none").attr("href", "#movie").attr("title", movie.title + " (" + movie.release_year + ")").append(poster);
            link.on("click", function () {
                sessionStorage.setItem("selectedMovieId", movie.id);
            });
            grid.append($("<div>").addClass("col").append(link));
        });

        $("#filmsEmpty").toggleClass("d-none", filtered.length > 0);
    }
};