<?php

require_once __DIR__ . '/../services/MovieGenreService.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';
require_once __DIR__ . '/../middleware/RoleMiddleware.php';
Flight::register('movieGenreService', 'MovieGenreService');
Flight::route('GET /movies/@id:[0-9]+/genres', function ($id) {
    Flight::json(Flight::movieGenreService()->getGenresByMovie($id));
});

Flight::route('GET /genres/@id:[0-9]+/movies', function ($id) {
    Flight::json(Flight::movieGenreService()->getMoviesByGenre($id));
});

Flight::group('', function () {

    Flight::route('GET /movie-genres', function () {
        Flight::json(Flight::movieGenreService()->getAll());
    });



    Flight::route('POST /movie-genres', function () {
        $data = Flight::request()->data->getData();
        Flight::json(Flight::movieGenreService()->create($data), 201);
    });

    Flight::route('DELETE /movie-genres/@movieId:[0-9]+/@genreId:[0-9]+', function ($movieId, $genreId) {
        Flight::movieGenreService()->delete($movieId, $genreId);
        Flight::json(['message' => 'Genre removed from movie']);
    });
}, [new AuthMiddleware(), new RoleMiddleware('admin')]);
