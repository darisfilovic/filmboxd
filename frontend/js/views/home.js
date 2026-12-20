const HomeView = {
    init: function () {
        Nav.update();
        MovieService.getAll(function (movies) {
            const latest = movies.slice().sort(function (a, b) {
                return Number(b.id) - Number(a.id);
            }).slice(0, 6);

            const grid = $("#homeMovies").empty();
            latest.forEach(function (movie) {
                let poster;
                if (movie.poster_url) {
                    poster = $("<img>").addClass("fb-poster").attr("src", movie.poster_url).attr("alt", movie.title);
                } else {
                    poster = $("<div>").addClass("fb-poster d-flex align-items-center justify-content-center text-center text-secondary bg-body-secondary p-2 small").text(movie.title);
                }
                const title = movie.release_year ? movie.title + " (" + movie.release_year + ")" : movie.title;
                const link = $("<a>").addClass("text-decoration-none").attr("href", "#movie").attr("title", title).append(poster);
                link.on("click", function () {
                    sessionStorage.setItem("selectedMovieId", movie.id);
                });
                grid.append($("<div>").addClass("col").append(link));
            });
            $("#homeEmpty").toggleClass("d-none", latest.length > 0);
        });
    }
};
