const HomeView = {
    init: function () {
        Nav.update();
        if (Auth.isLoggedIn()) {
            $("#homeUserName").text(Auth.getUser().user_name);
        }
        // The "See all" links open Films already sorted the right way.
        $("#homeNewLink").off("click").on("click", function () {
            sessionStorage.setItem("filmsSort", "year-desc");
        });
        $("#homeClassicsLink").off("click").on("click", function () {
            sessionStorage.setItem("filmsSort", "year-asc");
        });
        MovieService.getAll(function (movies) {
            const latest = movies.slice().sort(function (a, b) {
                return Number(b.id) - Number(a.id);
            }).slice(0, 6);
            HomeView.renderPosters($("#homeMovies"), latest);
            $("#homeEmpty").toggleClass("d-none", latest.length > 0);

            // Both rows come from the same GET /movies response, no extra request.
            const newest = movies.filter(function (movie) {
                return Number(movie.release_year) >= 2020;
            }).sort(function (a, b) {
                return Number(b.release_year) - Number(a.release_year);
            }).slice(0, 6);
            HomeView.renderPosters($("#homeNew"), newest);
            const classics = movies.filter(function (movie) {
                return Number(movie.release_year) > 0 && Number(movie.release_year) < 1980;
            }).sort(function (a, b) {
                return Number(a.release_year) - Number(b.release_year);
            }).slice(0, 6);
            HomeView.renderPosters($("#homeClassics"), classics);

            if (Auth.isLoggedIn()) {
                HomeView.loadLists(movies);
                HomeView.loadReviews(movies);
            }
        });
    },

    // A row of posters that open the movie page.
    renderPosters: function (grid, movies) {
        grid.empty();
        movies.forEach(function (movie) {
            let poster;
            if (movie.poster_url) {
                poster = $("<img>").addClass("fb-poster").attr("src", movie.poster_url).attr("alt", movie.title).attr("loading", "lazy");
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
    },

    // The 3 public lists of other members with the most films.
    loadLists: function (movies) {
        const user = Auth.getUser();
        const moviesById = {};
        movies.forEach(function (movie) {
            moviesById[movie.id] = movie;
        });
        ListService.getAll(function (lists) {
            ListItemService.getAll(function (items) {
                const popular = lists.filter(function (list) {
                    return Number(list.is_public) === 1 && Number(list.user_id) !== Number(user.id);
                }).map(function (list) {
                    return { list: list, movies: ListsView.moviesOf(list, items, moviesById) };
                }).sort(function (a, b) {
                    return b.movies.length - a.movies.length;
                }).slice(0, 3);
                const box = $("#homeLists").empty();
                popular.forEach(function (entry) {
                    box.append(ListsView.card(entry.list, entry.movies, false));
                });
            });
        });
    },

    // The 4 newest reviews, with the film poster, the author's avatar and the rating.
    loadReviews: function (movies) {
        const moviesById = {};
        movies.forEach(function (movie) {
            moviesById[movie.id] = movie;
        });
        ReviewService.getAll(function (reviews) {
            const latest = reviews.slice().sort(function (a, b) {
                return String(b.created_at).localeCompare(String(a.created_at));
            }).slice(0, 4);
            const box = $("#homeReviews").empty();
            latest.forEach(function (review) {
                const movie = moviesById[review.movie_id];
                if (!movie) {
                    return;
                }
                const rating = Number(review.rating);
                const poster = movie.poster_url
                    ? $("<img>").addClass("fb-poster").attr("src", movie.poster_url).attr("alt", movie.title)
                    : $("<div>").addClass("fb-poster d-flex align-items-center justify-content-center text-center text-secondary bg-body-secondary p-1 small").text(movie.title);
                const link = $("<a>").addClass("fb-review-poster").attr("href", "#movie").attr("title", movie.title).append(poster);
                const titleLink = $("<a>").addClass("text-white fw-bold text-decoration-none").attr("href", "#movie").text(movie.title);
                [link, titleLink].forEach(function (element) {
                    element.on("click", function () {
                        sessionStorage.setItem("selectedMovieId", movie.id);
                    });
                });
                const name = review.user_name || "User #" + review.user_id;
                const header = $("<div>").addClass("d-flex align-items-center gap-2 small text-secondary")
                    .append(Avatar.create(name, "sm"))
                    .append($("<span>").text(name))
                    .append($("<span>").addClass("fb-stars").text("\u2605".repeat(rating) + "\u2606".repeat(5 - rating)));
                const body = $("<div>").addClass("flex-grow-1")
                    .append(titleLink)
                    .append($("<small>").addClass("text-secondary ms-2").text(movie.release_year || ""))
                    .append(header.addClass("mt-1"))
                    .append($("<p>").addClass("mb-0 mt-2").text(review.comment || ""));
                box.append($("<div>").addClass("fb-review d-flex gap-3").append(link).append(body));
            });
        });
    }
};
