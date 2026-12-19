<?php

require_once __DIR__ . '/../services/MovieService.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';
require_once __DIR__ . '/../middleware/RoleMiddleware.php';
Flight::register('movieService', 'MovieService');

Flight::route('GET /movies', function () {
    Flight::json(Flight::movieService()->getAll());
});

Flight::route('GET /movies/@id:[0-9]+', function ($id) {
    Flight::json(Flight::movieService()->getById($id));
});
Flight::group('', function () {
    Flight::route('POST /movies', function () {
        $data = Flight::request()->data->getData();
        $id = Flight::movieService()->create($data);
        Flight::json(Flight::movieService()->getById($id), 201);
    });

    Flight::route('PUT /movies/@id:[0-9]+', function ($id) {
        $data = Flight::request()->data->getData();
        Flight::json(Flight::movieService()->update($id, $data));
    });

    Flight::route('DELETE /movies/@id:[0-9]+', function ($id) {
        Flight::movieService()->delete($id);
        Flight::json(['message' => 'Movie deleted']);
    });

    Flight::route('PATCH /movies/@id:[0-9]+/restore', function ($id) {
        Flight::movieService()->restore($id);
        Flight::json(['message' => 'Movie restored']);
    });
}, [new AuthMiddleware(), new RoleMiddleware('admin')]);
