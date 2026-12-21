const MovieView = {
    movieId: null,
    myReview: null,
    favouriteId: null,

    init: function () {
        MovieView.movieId = Number(sessionStorage.getItem("selectedMovieId"));
        if (!MovieView.movieId) {
            window.location.hash = "#films";
            return;
        }
        Nav.update();
        // Forget the review of the previous film and block Save until this film's reviews are loaded,
        // so Save or Delete can never act on the review of the film shown before.
        MovieView.myReview = null;
        MovieView.fillReviewForm();
        $("#reviewSaveButton").prop("disabled", true);
        MovieView.loadMovie();
        MovieView.loadGenres();
        MovieView.loadReviews();
        if (Auth.isLoggedIn()) {
            MovieView.loadMyLists();
            MovieView.loadFavourite();
        }
        $("#reviewForm").off("submit").on("submit", MovieView.saveReview);
        $("#reviewDeleteButton").off("click").on("click", function () {
            MovieView.deleteReview(MovieView.myReview.id);
        });
        $("#favouriteButton").off("click").on("click", MovieView.toggleFavourite);
        $("#addToListButton").off("click").on("click", MovieView.addToList);
    },

    loadMovie: function () {
        const movieId = MovieView.movieId;
        MovieService.getById(movieId, function (movie) {
            // The user may have opened another film before this answer came back.
            if (movieId !== MovieView.movieId) {
                return;
            }
            $("#movieTitle").text(movie.title);
            $("#movieYear").text(movie.release_year || "");
            $("#movieDirector").text(movie.director || "Unknown");
            $("#movieTagline").text(movie.tagline || "");
            $("#movieDescription").text(movie.description || "");

            const backdrop = $("#movieBackdrop").toggleClass("fb-backdrop-empty", !movie.backdrop_url);
            backdrop.css("background-image", movie.backdrop_url ? 'url("' + encodeURI(movie.backdrop_url) + '")' : "");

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
        const movieId = MovieView.movieId;
        MovieService.getGenres(movieId, function (genres) {
            if (movieId !== MovieView.movieId) {
                return;
            }
            const box = $("#movieGenres").empty();
            genres.forEach(function (genre) {
                box.append($("<span>").addClass("badge fb-badge me-1").text(genre.name));
            });
        });
    },

    loadReviews: function () {
        const movieId = MovieView.movieId;
        ReviewService.getByMovie(movieId, function (reviews) {
            if (movieId !== MovieView.movieId) {
                return;
            }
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

                const name = review.user_name || "User #" + review.user_id;
                const author = $("<strong>").addClass("text-white").text(name);
                const stars = $("<span>").addClass("fb-stars ms-2").text(MovieView.stars(Number(review.rating)));
                const header = $("<div>").addClass("d-flex justify-content-between align-items-center")
                    .append($("<span>").addClass("small text-secondary").text("Review by ").append(author).append(stars))
                    .append($("<small>").addClass("text-secondary").text(String(review.created_at).slice(0, 10)));
                const body = $("<div>").addClass("flex-grow-1")
                    .append(header)
                    .append($("<p>").addClass("mb-0 mt-1").text(review.comment || ""));
                const item = $("<div>").addClass("fb-review d-flex gap-3")
                    .append(Avatar.create(name, "sm"))
                    .append(body);

                if (isMine || Auth.isAdmin()) {
                    const deleteButton = $("<button>").attr("type", "button").addClass("btn btn-sm btn-outline-danger mt-2").text("Delete");
                    deleteButton.on("click", function () {
                        MovieView.deleteReview(review.id);
                    });
                    body.append(deleteButton);
                }
                box.append(item);
            });

            const count = reviews.length;
            $("#movieAverage").text(count > 0 ? (total / count).toFixed(1) : "-");
            $("#movieAverageStars").text(count > 0 ? MovieView.stars(Math.round(total / count)) : "");
            $("#movieReviewCount").text("from " + count + (count === 1 ? " review" : " reviews"));
            $("#movieNoReviews").toggleClass("d-none", count > 0);
            MovieView.renderHistogram(reviews);
            MovieView.fillReviewForm();
            $("#reviewSaveButton").prop("disabled", false);
        });
    },

    // Five bars (1 to 5 stars); the tallest bar is the most common rating.
    renderHistogram: function (reviews) {
        const counts = [0, 0, 0, 0, 0];
        reviews.forEach(function (review) {
            counts[Number(review.rating) - 1]++;
        });
        const max = Math.max.apply(null, counts);
        const box = $("#movieHistogram").empty();
        counts.forEach(function (count, index) {
            const percent = max > 0 ? Math.round(count / max * 100) : 0;
            const label = count + (count === 1 ? " rating" : " ratings") + " of " + (index + 1) + (index === 0 ? " star" : " stars");
            box.append($("<div>").addClass("fb-histogram-bar").css("height", Math.max(percent, 3) + "%")
                .attr("title", label).attr("aria-label", label));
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
        ConfirmDialog.show("Delete this review?", "Your rating and review of this film will be removed.", "Delete review", function () {
            ReviewService.delete(id, function () {
                toastr.success("Review deleted");
                MovieView.loadReviews();
            });
        });
    },

    // Finds out whether this movie is already one of the user's favourites.
    loadFavourite: function () {
        MovieView.favouriteId = null;
        MovieView.renderFavouriteButton();
        const movieId = MovieView.movieId;
        FavouriteService.getByUser(Auth.getUser().id, function (favourites) {
            if (movieId !== MovieView.movieId) {
                return;
            }
            const favourite = favourites.find(function (item) {
                return Number(item.movie_id) === MovieView.movieId;
            });
            MovieView.favouriteId = favourite ? favourite.id : null;
            MovieView.renderFavouriteButton();
        });
    },

    renderFavouriteButton: function () {
        const isFavourite = MovieView.favouriteId !== null;
        $("#favouriteButton").toggleClass("is-favourite", isFavourite)
            .attr("aria-pressed", String(isFavourite))
            .text(isFavourite ? "\u2665 In your favourites" : "\u2661 Add to favourites");
    },

    toggleFavourite: function () {
        if (MovieView.favouriteId !== null) {
            FavouriteService.delete(MovieView.favouriteId, function () {
                toastr.success("Removed from favourites");
                MovieView.loadFavourite();
            });
            return;
        }
        FavouriteService.create({ movie_id: MovieView.movieId }, function () {
            toastr.success("Added to favourites");
            MovieView.loadFavourite();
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