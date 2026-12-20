const MovieView = {
    movieId: null,
    myReview: null,

    init: function () {
        MovieView.movieId = Number(sessionStorage.getItem("selectedMovieId"));
        if (!MovieView.movieId) {
            window.location.hash = "#films";
            return;
        }
        Nav.update();
        MovieView.loadMovie();
        MovieView.loadGenres();
        MovieView.loadReviews();
        if (Auth.isLoggedIn()) {
            MovieView.loadMyLists();
        }
        $("#reviewForm").off("submit").on("submit", MovieView.saveReview);
        $("#reviewDeleteButton").off("click").on("click", function () {
            MovieView.deleteReview(MovieView.myReview.id);
        });
        $("#favouriteButton").off("click").on("click", MovieView.addFavourite);
        $("#addToListButton").off("click").on("click", MovieView.addToList);
    },

    loadMovie: function () {
        MovieService.getById(MovieView.movieId, function (movie) {
            $("#movieTitle").text(movie.title);
            $("#movieYear").text(movie.release_year || "");
            $("#movieDirector").text(movie.director || "Unknown");
            $("#movieTagline").text(movie.tagline || "");
            $("#movieDescription").text(movie.description || "");

            const backdrop = $("#movieBackdrop").toggleClass("d-none", !movie.backdrop_url);
            backdrop.css("background-image", movie.backdrop_url ? 'url("' + encodeURI(movie.backdrop_url) + '")' : "none");
            $(".fb-movie-body").toggleClass("mt-4", !movie.backdrop_url);

            let poster;
            if (movie.poster_url) {
                poster = $("<img>").addClass("fb-poster").attr("src", movie.poster_url).attr("alt", movie.title);
            } else {
                poster = $("<div>").addClass("fb-poster d-flex align-items-center justify-content-center text-center text-secondary bg-body-secondary p-2").text(movie.title);
            }
            $("#moviePoster").empty().append(poster);
        });
    },

    loadGenres: function () {
        MovieService.getGenres(MovieView.movieId, function (genres) {
            const box = $("#movieGenres").empty();
            genres.forEach(function (genre) {
                box.append($("<span>").addClass("badge fb-badge me-1").text(genre.name));
            });
        });
    },

    loadReviews: function () {
        ReviewService.getByMovie(MovieView.movieId, function (reviews) {
            const user = Auth.getUser();
            const box = $("#movieReviews").empty();
            let total = 0;
            MovieView.myReview = null;

            reviews.forEach(function (review) {
                total += Number(review.rating);
                const isMine = user !== null && Number(review.user_id) === Number(user.id);
                if (isMine) {
                    MovieView.myReview = review;
                }

                const author = $("<strong>").addClass("text-white").text(review.user_name || "User #" + review.user_id);
                const stars = $("<span>").addClass("fb-stars ms-1").text(MovieView.stars(Number(review.rating)));
                const header = $("<div>").addClass("d-flex justify-content-between")
                    .append($("<span>").text("Review by ").append(author).append(stars))
                    .append($("<small>").addClass("text-secondary").text(String(review.created_at).slice(0, 10)));
                const item = $("<div>").addClass("fb-review")
                    .append(header)
                    .append($("<p>").addClass("mb-0").text(review.comment || ""));

                if (isMine || Auth.isAdmin()) {
                    const deleteButton = $("<button>").attr("type", "button").addClass("btn btn-sm btn-outline-danger mt-2").text("Delete");
                    deleteButton.on("click", function () {
                        MovieView.deleteReview(review.id);
                    });
                    item.append(deleteButton);
                }
                box.append(item);
            });

            const count = reviews.length;
            $("#movieAverage").text(count > 0 ? (total / count).toFixed(1) : "-");
            $("#movieAverageStars").text(count > 0 ? MovieView.stars(Math.round(total / count)) : "");
            $("#movieReviewCount").text("from " + count + (count === 1 ? " review" : " reviews"));
            $("#movieNoReviews").toggleClass("d-none", count > 0);
            MovieView.fillReviewForm();
        });
    },

    fillReviewForm: function () {
        const review = MovieView.myReview;
        $("#reviewRating").val(review ? String(review.rating) : "5");
        $("#reviewComment").val(review ? review.comment || "" : "");
        $("#reviewDeleteButton").toggleClass("d-none", review === null);
    },

    stars: function (rating) {
        return "\u2605".repeat(rating) + "\u2606".repeat(5 - rating);
    },

    saveReview: function (event) {
        event.preventDefault();
        const data = {
            rating: Number($("#reviewRating").val()),
            comment: $("#reviewComment").val().trim()
        };
        if (MovieView.myReview) {
            ReviewService.update(MovieView.myReview.id, data, function () {
                toastr.success("Review updated");
                MovieView.loadReviews();
            });
        } else {
            data.movie_id = MovieView.movieId;
            ReviewService.create(data, function () {
                toastr.success("Review saved");
                MovieView.loadReviews();
            });
        }
    },

    deleteReview: function (id) {
        if (!confirm("Delete this review?")) {
            return;
        }
        ReviewService.delete(id, function () {
            toastr.success("Review deleted");
            MovieView.loadReviews();
        });
    },

    addFavourite: function () {
        FavouriteService.create({ movie_id: MovieView.movieId }, function () {
            toastr.success("Added to favourites");
        });
    },

    loadMyLists: function () {
        const user = Auth.getUser();
        ListService.getAll(function (lists) {
            const select = $("#movieListSelect").empty();
            const myLists = lists.filter(function (list) {
                return Number(list.user_id) === Number(user.id);
            });
            if (myLists.length === 0) {
                select.append($("<option>").val("").text("No lists yet"));
            }
            myLists.forEach(function (list) {
                select.append($("<option>").val(list.id).text(list.title));
            });
        });
    },

    addToList: function () {
        const listId = Number($("#movieListSelect").val());
        if (!listId) {
            toastr.info("Create a list on the Lists page first");
            return;
        }
        ListItemService.create({ list_id: listId, movie_id: MovieView.movieId }, function () {
            toastr.success("Added to the list");
        });
    }
};