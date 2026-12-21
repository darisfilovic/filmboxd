<?php

require_once __DIR__ . '/../services/GenreService.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';
require_once __DIR__ . '/../middleware/RoleMiddleware.php';
Flight::register('genreService', 'GenreService');

Flight::route('GET /genres', function () {
    Flight::json(Flight::genreService()->getAll());
});

Flight::route('GET /genres/@id:[0-9]+', function ($id) {
    Flight::json(Flight::genreService()->getById($id));
});
Flight::group('', function () {
    Flight::route('POST /genres', function () {
        $data = Flight::request()->data->getData();
        $id = Flight::genreService()->create($data);
        Flight::json(Flight::genreService()->getById($id), 201);
    });

    Flight::route('PUT /genres/@id:[0-9]+', function ($id) {
        $data = Flight::request()->data->getData();
        Flight::json(Flight::genreService()->update($id, $data));
    });

    Flight::route('DELETE /genres/@id:[0-9]+', function ($id) {
        Flight::genreService()->delete($id);
        Flight::json(['message' => 'Genre deleted']);
    });

    Flight::route('PATCH /genres/@id:[0-9]+/restore', function ($id) {
        Flight::genreService()->restore($id);
        Flight::json(['message' => 'Genre restored']);
    });
}, [new AuthMiddleware(), new RoleMiddleware('admin')]);
