const AdminView = {
    genres: [],
    moviesById: {},
    usersById: {},
    editGenreIds: [],

    init: function () {
        if (!Auth.isAdmin()) {
            window.location.hash = Auth.isLoggedIn() ? "#films" : "#login";
            return;
        }
        $("#adminAddMovieButton").off("click").on("click", function () {
            AdminView.openMovieModal(null);
        });
        $("#adminMovieSaveButton").off("click").on("click", AdminView.saveMovie);
        $("#adminTmdbForm").off("submit").on("submit", function (event) {
            event.preventDefault();
            AdminView.searchTmdb();
        });
        $("#adminGenreForm").off("submit").on("submit", function (event) {
            event.preventDefault();
            AdminView.createGenre();
        });
        $("#adminRenameGenreForm").off("submit").on("submit", function (event) {
            event.preventDefault();
            AdminView.renameGenre();
        });
        // Put the cursor in the field as soon as the rename dialog is open.
        $("#adminRenameGenreModal").off("shown.bs.modal").on("shown.bs.modal", function () {
            $("#adminRenameGenreName").trigger("focus").trigger("select");
        });
        AdminView.loadAll();
    },

    loadAll: function () {
        AdminView.loadGenres();
        MovieService.getAll(function (movies) {
            AdminView.moviesById = {};
            movies.forEach(function (movie) {
                AdminView.moviesById[movie.id] = movie;
            });
            AdminView.renderMovies(movies);
            UserService.getAll(function (users) {
                AdminView.usersById = {};
                users.forEach(function (user) {
                    AdminView.usersById[user.id] = user;
                });
                AdminView.renderUsers(users);
                AdminView.loadReviews();
            });
        });
    },

    actionButton: function (text, style, onClick) {
        const button = $("<button>").attr("type", "button").addClass("btn btn-sm ms-1 " + style).text(text);
        button.on("click", onClick);
        return button;
    },

    // After a delete the row stays visible (faded) with a Restore button, so the admin can undo it.
    markDeleted: function (row, restore) {
        row.addClass("opacity-50");
        row.find(".fb-actions").empty().append(AdminView.actionButton("Restore", "btn-outline-secondary", function () {
            restore(function () {
                toastr.success("Restored");
                AdminView.loadAll();
            });
        }));
    },

    /* ---------- Films ---------- */

    renderMovies: function (movies) {
        const rows = $("#adminMovieRows").empty();
        movies.forEach(function (movie) {
            let poster;
            if (movie.poster_url) {
                poster = $("<img>").addClass("fb-thumb").attr("src", movie.poster_url).attr("alt", "");
            } else {
                poster = $("<div>").addClass("fb-thumb bg-body-secondary");
            }
            const row = $("<tr>");
            const actions = $("<td>").addClass("text-end fb-actions")
                .append(AdminView.actionButton("Edit", "btn-outline-secondary", function () {
                    AdminView.openMovieModal(movie);
                }))
                .append(AdminView.actionButton("Delete", "btn-outline-danger", function () {
                    ConfirmDialog.show("Delete \"" + movie.title + "\"?", "The film will be hidden everywhere. You can restore it until you leave this page.", "Delete film", function () {
                        MovieService.delete(movie.id, function () {
                            toastr.success("Film deleted");
                            AdminView.markDeleted(row, function (done) {
                                MovieService.restore(movie.id, done);
                            });
                        });
                    });
                }));
            row.append($("<td>").append(poster))
                .append($("<td>").text(movie.title))
                .append($("<td>").addClass("d-none d-sm-table-cell").text(movie.release_year || ""))
                .append($("<td>").addClass("d-none d-md-table-cell").text(movie.director || ""))
                .append(actions);
            rows.append(row);
        });
    },

    openMovieModal: function (movie) {
        $("#adminMovieForm")[0].reset();
        $("#adminTmdbForm")[0].reset();
        $("#adminTmdbResults").empty();
        $("#adminMovieModalTitle").text(movie ? "Edit film" : "Add film");
        AdminView.fillMovieForm(movie || {});
        $("#adminMovieId").val(movie ? movie.id : "");
        AdminView.editGenreIds = [];
        AdminView.renderGenreCheckboxes();
        $("#adminMovieSaveButton").prop("disabled", false);
        if (movie) {
            AdminView.loadMovieGenres(movie.id);
        }
        bootstrap.Modal.getOrCreateInstance(document.getElementById("adminMovieModal")).show();
    },

    fillMovieForm: function (movie) {
        $("#adminMovieTmdbId").val(movie.tmdb_id || "");
        $("#adminMovieTitle").val(movie.title || "");
        $("#adminMovieYear").val(movie.release_year || "");
        $("#adminMovieDirector").val(movie.director || "");
        $("#adminMovieTagline").val(movie.tagline || "");
        $("#adminMovieDescription").val(movie.description || "");
        $("#adminMoviePoster").val(movie.poster_url || "");
        $("#adminMovieBackdrop").val(movie.backdrop_url || "");
    },

    renderGenreCheckboxes: function () {
        const box = $("#adminMovieGenres").empty();
        AdminView.genres.forEach(function (genre) {
            const input = $("<input>").attr("type", "checkbox").addClass("form-check-input")
                .attr("id", "adminGenre" + genre.id).val(genre.id);
            const label = $("<label>").addClass("form-check-label").attr("for", "adminGenre" + genre.id).text(genre.name);
            box.append($("<div>").addClass("form-check").append(input).append(label));
        });
    },

    searchTmdb: function () {
        const query = $("#adminTmdbQuery").val().trim();
        if (query === "") {
            toastr.warning("Enter a film title to search");
            return;
        }
        TmdbService.search(query, function (results) {
            const list = $("#adminTmdbResults").empty();
            if (results.length === 0) {
                list.append($("<div>").addClass("list-group-item text-secondary").text("No films found"));
            }
            const inCatalog = {};
            Object.values(AdminView.moviesById).forEach(function (movie) {
                if (movie.tmdb_id) {
                    inCatalog[movie.tmdb_id] = true;
                }
            });
            results.slice(0, 8).forEach(function (result) {
                const thumb = result.poster_url
                    ? $("<img>").addClass("fb-thumb").attr("src", result.poster_url).attr("alt", "").attr("loading", "lazy")
                    : $("<div>").addClass("fb-thumb bg-body-secondary");
                const title = $("<div>").addClass("text-white fw-semibold").text(result.title)
                    .append($("<span>").addClass("text-secondary fw-normal ms-2").text(result.release_year || ""));
                if (inCatalog[result.tmdb_id]) {
                    title.append($("<span>").addClass("badge fb-badge ms-2").text("Already in Filmboxd"));
                }
                const description = String(result.description || "");
                const text = $("<div>").addClass("flex-grow-1 min-w-0")
                    .append(title)
                    .append($("<div>").addClass("small text-secondary fb-tmdb-description").text(description));
                const item = $("<button>").attr("type", "button")
                    .addClass("list-group-item list-group-item-action d-flex gap-3 align-items-center text-start")
                    .append(thumb).append(text);
                item.on("click", function () {
                    TmdbService.getMovie(result.tmdb_id, function (details) {
                        AdminView.fillMovieForm(details);
                        $("#adminTmdbResults").empty();
                        toastr.info("Details filled in from TMDB");
                    });
                });
                list.append(item);
            });
        });
    },

    valueOrNull: function (selector) {
        const value = $(selector).val().trim();
        return value === "" ? null : value;
    },

    saveMovie: function () {
        const id = $("#adminMovieId").val();
        const year = AdminView.valueOrNull("#adminMovieYear");
        const tmdbId = AdminView.valueOrNull("#adminMovieTmdbId");
        const data = {
            title: $("#adminMovieTitle").val(),
            release_year: year === null ? null : Number(year),
            director: AdminView.valueOrNull("#adminMovieDirector"),
            tagline: AdminView.valueOrNull("#adminMovieTagline"),
            description: AdminView.valueOrNull("#adminMovieDescription"),
            poster_url: AdminView.valueOrNull("#adminMoviePoster"),
            backdrop_url: AdminView.valueOrNull("#adminMovieBackdrop"),
            tmdb_id: tmdbId === null ? null : Number(tmdbId)
        };
        const onSaved = function (movie) {
            AdminView.saveGenres(movie.id, function (failed) {
                AdminView.loadAll();
                if (failed > 0) {
                    // The film itself is saved. Keep the dialog open in edit mode (so a second
                    // Save updates this film instead of adding it again) and show the real genres.
                    $("#adminMovieId").val(movie.id);
                    $("#adminMovieModalTitle").text("Edit film");
                    AdminView.loadMovieGenres(movie.id);
                    toastr.warning("The film was saved, but " + failed + (failed === 1 ? " genre change" : " genre changes") + " failed. Check the genres and save again.");
                    return;
                }
                bootstrap.Modal.getOrCreateInstance(document.getElementById("adminMovieModal")).hide();
                toastr.success(id ? "Film updated" : "Film added");
            });
        };
        if (id) {
            MovieService.update(id, data, onSaved);
        } else {
            MovieService.create(data, onSaved);
        }
    },

    // Ticks the genres the film has in the database and remembers them for saveGenres().
    // Save stays disabled until they are loaded: saveGenres() compares the boxes with this list,
    // and ticks made before the answer would be overwritten by it.
    loadMovieGenres: function (movieId) {
        $("#adminMovieSaveButton").prop("disabled", true);
        MovieService.getGenres(movieId, function (genres) {
            $("#adminMovieSaveButton").prop("disabled", false);
            AdminView.editGenreIds = genres.map(function (genre) {
                return Number(genre.id);
            });
            $("#adminMovieGenres input").prop("checked", false);
            AdminView.editGenreIds.forEach(function (id) {
                $("#adminGenre" + id).prop("checked", true);
            });
        });
    },

    // Adds the newly checked genres and removes the unchecked ones, then calls done(failed) once,
    // where failed is the number of genre changes that did not work.
    saveGenres: function (movieId, done) {
        const checked = $("#adminMovieGenres input:checked").map(function () {
            return Number(this.value);
        }).get();
        const toAdd = checked.filter(function (genreId) {
            return !AdminView.editGenreIds.includes(genreId);
        });
        const toRemove = AdminView.editGenreIds.filter(function (genreId) {
            return !checked.includes(genreId);
        });
        let pending = toAdd.length + toRemove.length;
        let failed = 0;
        if (pending === 0) {
            done(0);
            return;
        }
        const finishOne = function () {
            pending--;
            if (pending === 0) {
                done(failed);
            }
        };
        const failOne = function (message) {
            failed++;
            toastr.error(message);
            finishOne();
        };
        toAdd.forEach(function (genreId) {
            MovieGenreService.create(movieId, genreId, finishOne, failOne);
        });
        toRemove.forEach(function (genreId) {
            MovieGenreService.delete(movieId, genreId, finishOne, failOne);
        });
    },

    /* ---------- Genres ---------- */

    loadGenres: function () {
        GenreService.getAll(function (genres) {
            AdminView.genres = genres;
            const list = $("#adminGenreRows").empty();
            genres.forEach(function (genre) {
                const row = $("<li>").addClass("list-group-item d-flex justify-content-between align-items-center");
                const actions = $("<span>").addClass("fb-actions")
                    .append(AdminView.actionButton("Rename", "btn-outline-secondary", function () {
                        AdminView.openRenameGenre(genre);
                    }))
                    .append(AdminView.actionButton("Delete", "btn-outline-danger", function () {
                        ConfirmDialog.show("Delete genre \"" + genre.name + "\"?", "The genre will be hidden. You can restore it until you leave this page.", "Delete genre", function () {
                            GenreService.delete(genre.id, function () {
                                toastr.success("Genre deleted");
                                AdminView.markDeleted(row, function (done) {
                                    GenreService.restore(genre.id, done);
                                });
                            });
                        });
                    }));
                row.append($("<span>").text(genre.name)).append(actions);
                list.append(row);
            });
        });
    },

    openRenameGenre: function (genre) {
        $("#adminRenameGenreId").val(genre.id);
        $("#adminRenameGenreName").val(genre.name);
        $("#adminRenameGenreOld").text(genre.name);
        bootstrap.Modal.getOrCreateInstance(document.getElementById("adminRenameGenreModal")).show();
    },

    renameGenre: function () {
        const id = $("#adminRenameGenreId").val();
        GenreService.update(id, { name: $("#adminRenameGenreName").val() }, function () {
            bootstrap.Modal.getOrCreateInstance(document.getElementById("adminRenameGenreModal")).hide();
            toastr.success("Genre renamed");
            AdminView.loadGenres();
        });
    },

    createGenre: function () {
        GenreService.create({ name: $("#adminGenreName").val() }, function () {
            toastr.success("Genre added");
            $("#adminGenreName").val("");
            AdminView.loadGenres();
        });
    },

    /* ---------- Users ---------- */

    renderUsers: function (users) {
        const currentUser = Auth.getUser();
        const rows = $("#adminUserRows").empty();
        users.forEach(function (user) {
            const row = $("<tr>");
            const isMe = Number(user.id) === Number(currentUser.id);
            const roleCell = $("<td>");
            const actions = $("<td>").addClass("text-end fb-actions");

            if (isMe) {
                roleCell.append($("<span>").addClass("badge text-bg-success").text(user.role));
                actions.append($("<small>").addClass("text-secondary").text("You"));
            } else {
                const select = $("<select>").addClass("form-select form-select-sm w-auto")
                    .attr("aria-label", "Role of " + user.user_name)
                    .append($("<option>").val("member").text("member"))
                    .append($("<option>").val("admin").text("admin"))
                    .val(user.role);
                select.on("change", function () {
                    UserService.update(user.id, { role: select.val() }, function () {
                        toastr.success(user.user_name + " is now " + select.val());
                    }, function (message) {
                        toastr.error(message);
                        select.val(user.role);
                    });
                });
                roleCell.append(select);
                actions.append(AdminView.actionButton("Delete", "btn-outline-danger", function () {
                    ConfirmDialog.show("Delete user \"" + user.user_name + "\"?", "The user will not be able to log in. You can restore the account until you leave this page.", "Delete user", function () {
                        UserService.delete(user.id, function () {
                            toastr.success("User deleted");
                            row.children().eq(3).text("deleted");
                            AdminView.markDeleted(row, function (done) {
                                UserService.restore(user.id, done);
                            });
                        });
                    });
                }));
            }

            row.append($("<td>").append($("<span>").addClass("d-inline-flex align-items-center gap-2")
                    .append(Avatar.create(user.user_name, "sm")).append($("<span>").text(user.user_name))))
                .append($("<td>").addClass("d-none d-md-table-cell").text(user.email))
                .append(roleCell)
                .append($("<td>").addClass("d-none d-sm-table-cell").text(user.status))
                .append(actions);
            rows.append(row);
        });
    },

    /* ---------- Reviews ---------- */

    loadReviews: function () {
        ReviewService.getAll(function (reviews) {
            const rows = $("#adminReviewRows").empty();
            reviews.forEach(function (review) {
                const movie = AdminView.moviesById[review.movie_id];
                const user = AdminView.usersById[review.user_id];
                const rating = Number(review.rating);
                const comment = review.comment || "";
                const row = $("<tr>");
                const actions = $("<td>").addClass("text-end fb-actions")
                    .append(AdminView.actionButton("Delete", "btn-outline-danger", function () {
                        ConfirmDialog.show("Delete this review?", "The review will be hidden. You can restore it until you leave this page.", "Delete review", function () {
                            ReviewService.delete(review.id, function () {
                                toastr.success("Review deleted");
                                AdminView.markDeleted(row, function (done) {
                                    ReviewService.restore(review.id, done);
                                });
                            });
                        });
                    }));
                row.append($("<td>").text(movie ? movie.title : "Unknown film"))
                    .append($("<td>").text(user ? user.user_name : "Unknown user"))
                    .append($("<td>").addClass("d-none d-sm-table-cell").append($("<span>").addClass("fb-stars").text("★".repeat(rating) + "☆".repeat(5 - rating))))
                    .append($("<td>").addClass("d-none d-md-table-cell").attr("title", comment).text(comment.length > 80 ? comment.slice(0, 80) + "…" : comment))
                    .append(actions);
                rows.append(row);
            });
        });
    }
};
