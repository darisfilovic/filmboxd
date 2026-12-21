const ListView = {
    listId: null,
    list: null,
    isOwner: false,

    init: function () {
        if (!Auth.isLoggedIn()) {
            window.location.hash = "#login";
            return;
        }
        ListView.listId = Number(sessionStorage.getItem("selectedListId"));
        if (!ListView.listId) {
            window.location.hash = "#lists";
            return;
        }
        $("#listEditForm").addClass("d-none");
        $("#listEditButton").off("click").on("click", ListView.showEditForm);
        $("#listEditCancel").off("click").on("click", function () {
            $("#listEditForm").addClass("d-none");
        });
        $("#listEditForm").off("submit").on("submit", ListView.save);
        ListView.load();
    },

    load: function () {
        ListService.getById(ListView.listId, function (list) {
            ListView.list = list;
            ListView.isOwner = Number(list.user_id) === Number(Auth.getUser().id);
            $("#listOwner").text(ListView.isOwner ? "Your list" : "List by another member");
            $("#listVisibility").text(Number(list.is_public) === 1 ? "Public" : "Private");
            $("#listName").text(list.title);
            $("#listText").text(list.description || "");
            $("#listEditButton").toggleClass("d-none", !ListView.isOwner);
            ListView.loadMovies();
        }, function (message) {
            toastr.error(message);
            window.location.hash = "#lists";
        });
    },

    loadMovies: function () {
        MovieService.getAll(function (movies) {
            const moviesById = {};
            movies.forEach(function (movie) {
                moviesById[movie.id] = movie;
            });
            ListItemService.getByList(ListView.listId, function (items) {
                ListView.render(items, moviesById);
            });
        });
    },

    render: function (items, moviesById) {
        const grid = $("#listMovies").empty();
        items.forEach(function (item) {
            const movie = moviesById[item.movie_id];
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

            const column = $("<div>").addClass("col").append(link);
            if (ListView.isOwner) {
                const removeButton = $("<button>").attr("type", "button").addClass("btn btn-link btn-sm text-secondary p-0 mt-1").text("Remove");
                removeButton.on("click", function () {
                    ListView.removeItem(item.id);
                });
                column.append(removeButton);
            }
            grid.append(column);
        });
        $("#listEmpty").toggleClass("d-none", grid.children().length > 0);
    },

    showEditForm: function () {
        $("#listEditTitle").val(ListView.list.title);
        $("#listEditDescription").val(ListView.list.description || "");
        $("#listEditPublic").prop("checked", Number(ListView.list.is_public) === 1);
        $("#listEditForm").removeClass("d-none");
    },

    save: function (event) {
        event.preventDefault();
        const data = {
            title: $("#listEditTitle").val().trim(),
            description: $("#listEditDescription").val().trim(),
            is_public: $("#listEditPublic").is(":checked")
        };
        ListService.update(ListView.listId, data, function () {
            $("#listEditForm").addClass("d-none");
            toastr.success("List updated");
            ListView.load();
        });
    },

    removeItem: function (itemId) {
        ConfirmDialog.show("Remove this film?", "The film will be removed from this list.", "Remove", function () {
            ListItemService.delete(itemId, function () {
                toastr.success("Film removed from the list");
                ListView.loadMovies();
            });
        });
    }
};
