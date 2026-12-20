const ProfileView = {
    init: function () {
        if (!Auth.isLoggedIn()) {
            window.location.hash = "#login";
            return;
        }
        const user = Auth.getUser();
        $("#profileAvatar").replaceWith(Avatar.create(user.user_name, "lg").attr("id", "profileAvatar"));
        $("#profileName").text(user.user_name);
        const since = new Date(String(user.created_at).replace(" ", "T"));
        $("#profileSince").text("Member since " + since.toLocaleDateString("en-US", { month: "long", year: "numeric" }));
        ProfileView.load(user);
    },

    load: function (user) {
        MovieService.getAll(function (movies) {
            const moviesById = {};
            movies.forEach(function (movie) {
                moviesById[movie.id] = movie;
            });
            ProfileView.loadFavourites(user, moviesById);
            ProfileView.loadReviews(user, moviesById);
            ProfileView.loadLists(user, moviesById);
        });
    },

    loadLists: function (user, moviesById) {
        ListService.getAll(function (lists) {
            const myLists = lists.filter(function (list) {
                return Number(list.user_id) === Number(user.id);
            });
            $("#profileListCount").text(myLists.length);
            ListItemService.getAll(function (items) {
                const box = $("#profileLists").empty();
                myLists.forEach(function (list) {
                    box.append(ListsView.card(list, ListsView.moviesOf(list, items, moviesById), false));
                });
                $("#profileListsEmpty").toggleClass("d-none", myLists.length > 0);
            });
        });
    },

    loadFavourites: function (user, moviesById) {
        FavouriteService.getByUser(user.id, function (favourites) {
            const grid = $("#profileFavourites").empty();
            favourites.forEach(function (favourite) {
                const movie = moviesById[favourite.movie_id];
                if (!movie) {
                    return;
                }

                let poster;
                if (movie.poster_url) {
                    poster = $("<img>").addClass("fb-poster").attr("src", movie.poster_url).attr("alt", movie.title);
                } else {
                    poster = $("<div>").addClass("fb-poster d-flex align-items-center justify-content-center text-center text-secondary bg-body-secondary p-2 small").text(movie.title);
                }
                const link = $("<a>").addClass("text-decoration-none").attr("href", "#movie").attr("title", movie.title).append(poster);
                link.on("click", function () {
                    sessionStorage.setItem("selectedMovieId", movie.id);
                });

                const removeButton = $("<button>").attr("type", "button").addClass("btn btn-link btn-sm text-secondary p-0 mt-1").text("Remove");
                removeButton.on("click", function () {
                    ProfileView.removeFavourite(favourite.id, user, moviesById);
                });

                grid.append($("<div>").addClass("col").append(link).append(removeButton));
            });
            $("#profileFavouritesEmpty").toggleClass("d-none", grid.children().length > 0);
        });
    },

    removeFavourite: function (id, user, moviesById) {
        FavouriteService.delete(id, function () {
            toastr.success("Removed from favourites");
            ProfileView.loadFavourites(user, moviesById);
        });
    },

    loadReviews: function (user, moviesById) {
        ReviewService.getAll(function (reviews) {
            const myReviews = reviews.filter(function (review) {
                return Number(review.user_id) === Number(user.id);
            }).sort(function (a, b) {
                return String(b.created_at).localeCompare(String(a.created_at));
            });
            $("#profileReviewCount").text(myReviews.length);

            const container = $("#profileReviews").empty();
            myReviews.forEach(function (review) {
                const movie = moviesById[review.movie_id];
                const title = movie ? movie.title : "Unknown film";
                const rating = Number(review.rating);

                const titleLink = $("<a>").addClass("text-white fw-bold text-decoration-none").attr("href", "#movie").text(title);
                titleLink.on("click", function () {
                    sessionStorage.setItem("selectedMovieId", review.movie_id);
                });
                const stars = $("<span>").addClass("fb-stars ms-1").text("\u2605".repeat(rating) + "\u2606".repeat(5 - rating));
                const header = $("<div>").addClass("d-flex justify-content-between")
                    .append($("<span>").append(titleLink).append(stars))
                    .append($("<small>").addClass("text-secondary").text(String(review.created_at).slice(0, 10)));
                const text = $("<p>").addClass("mb-0").text(review.comment || "");

                container.append($("<div>").addClass("fb-review").append(header).append(text));
            });
            $("#profileReviewsEmpty").toggleClass("d-none", myReviews.length > 0);
        });
    }
};