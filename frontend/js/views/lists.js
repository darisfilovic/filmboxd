const ListsView = {
    init: function () {
        if (!Auth.isLoggedIn()) {
            window.location.hash = "#login";
            return;
        }
        $("#listCreateButton").off("click").on("click", ListsView.create);
        $("#listForm").off("submit").on("submit", function (event) {
            event.preventDefault();
            ListsView.create();
        });
        ListsView.load();
    },

    load: function () {
        MovieService.getAll(function (movies) {
            const moviesById = {};
            movies.forEach(function (movie) {
                moviesById[movie.id] = movie;
            });
            ListItemService.getAll(function (items) {
                ListService.getAll(function (lists) {
                    ListsView.render(lists, items, moviesById);
                });
            });
        });
    },

    render: function (lists, items, moviesById) {
        const user = Auth.getUser();
        const myLists = $("#myLists").empty();
        const otherLists = $("#otherLists").empty();

        lists.forEach(function (list) {
            const movies = ListsView.moviesOf(list, items, moviesById);
            const isMine = Number(list.user_id) === Number(user.id);
            const card = ListsView.card(list, movies, isMine || Auth.isAdmin());
            if (isMine) {
                myLists.append(card);
            } else {
                otherLists.append(card);
            }
        });

        $("#myListsEmpty").toggleClass("d-none", myLists.children().length > 0);
        $("#otherListsSection").toggleClass("d-none", otherLists.children().length === 0);
    },

    // The movies in one list, in the order they were added. Also used by the home and profile views.
    moviesOf: function (list, items, moviesById) {
        return items.filter(function (item) {
            return Number(item.list_id) === Number(list.id);
        }).map(function (item) {
            return moviesById[item.movie_id];
        }).filter(function (movie) {
            return movie !== undefined;
        });
    },

    // One list card (posters, title, number of films, description). Also used by the home and profile views.
    card: function (list, movies, canDelete) {
        const link = $("<a>").attr("href", "#list").addClass("stretched-link text-white text-decoration-none").text(list.title);
        link.on("click", function () {
            sessionStorage.setItem("selectedListId", list.id);
        });

        const body = $("<div>").addClass("card-body");
        const posters = $("<div>").addClass("fb-list-posters mb-3");
        movies.slice(0, 4).forEach(function (movie) {
            if (movie.poster_url) {
                posters.append($("<img>").attr("src", movie.poster_url).attr("alt", movie.title));
            } else {
                // No poster: a box with the title, like everywhere else on the site.
                posters.append($("<div>").addClass("fb-list-poster-fallback d-flex align-items-center justify-content-center text-center text-secondary bg-body-secondary p-1 small").text(movie.title));
            }
        });
        if (posters.children().length > 0) {
            body.append(posters);
        }

        body.append($("<h2>").addClass("h6 mb-1").append(link));
        body.append($("<small>").addClass("text-secondary").text(movies.length + (movies.length === 1 ? " film" : " films")));
        body.append($("<span>").addClass("badge fb-badge ms-2").text(Number(list.is_public) === 1 ? "Public" : "Private"));
        if (list.description) {
            body.append($("<p>").addClass("small text-secondary mt-2 mb-0").text(list.description));
        }
        if (movies.length > 0) {
            const titles = movies.slice(0, 3).map(function (movie) {
                return movie.title;
            }).join(", ");
            body.append($("<p>").addClass("small mt-2 mb-0").text(titles + (movies.length > 3 ? ", ..." : "")));
        }

        const card = $("<div>").addClass("card fb-card h-100").append(body);
        if (canDelete) {
            const deleteButton = $("<button>").attr("type", "button").addClass("btn btn-sm btn-outline-danger position-relative z-2").text("Delete");
            deleteButton.on("click", function () {
                ListsView.remove(list.id);
            });
            card.append($("<div>").addClass("card-footer bg-transparent border-0 pt-0").append(deleteButton));
        }
        return $("<div>").addClass("col").append(card);
    },

    create: function () {
        const data = {
            title: $("#listTitle").val().trim(),
            description: $("#listDescription").val().trim(),
            is_public: $("#listPublic").is(":checked")
        };
        ListService.create(data, function () {
            bootstrap.Modal.getOrCreateInstance(document.getElementById("listModal")).hide();
            $("#listForm")[0].reset();
            toastr.success("List created");
            ListsView.load();
        });
    },

    remove: function (id) {
        ConfirmDialog.show("Delete this list?", "The list and all films in it will be removed. This cannot be undone.", "Delete list", function () {
            ListService.delete(id, function () {
                toastr.success("List deleted");
                ListsView.load();
            });
        });
    }
};