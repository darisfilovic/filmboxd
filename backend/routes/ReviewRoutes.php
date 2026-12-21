<?php

require_once __DIR__ . '/../services/ReviewService.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';
require_once __DIR__ . '/../middleware/RoleMiddleware.php';
Flight::register('reviewService', 'ReviewService');

Flight::route('GET /movies/@id:[0-9]+/reviews', function ($id) {
    Flight::json(Flight::reviewService()->getByMovieId($id));
});

Flight::group('', function () {

    Flight::route('GET /reviews', function () {
        Flight::json(Flight::reviewService()->getAll());
    });

    Flight::route('GET /reviews/@id:[0-9]+', function ($id) {
        Flight::json(Flight::reviewService()->getById($id));
    });


    Flight::route('POST /reviews', function () {
        $data = Flight::request()->data->getData();
        $id = Flight::reviewService()->create($data, Flight::get('user'));
        Flight::json(Flight::reviewService()->getById($id), 201);
    });

    Flight::route('PUT /reviews/@id:[0-9]+', function ($id) {
        $data = Flight::request()->data->getData();
        Flight::json(Flight::reviewService()->update($id, $data, Flight::get('user')));
    });

    Flight::route('DELETE /reviews/@id:[0-9]+', function ($id) {
        Flight::reviewService()->delete($id, Flight::get('user'));
        Flight::json(['message' => 'Review deleted']);
    });

    Flight::group('', function () {
    Flight::route('PATCH /reviews/@id:[0-9]+/restore', function ($id) {
        Flight::reviewService()->restore($id);
        Flight::json(['message' => 'Review restored']);
    });
}, [new AuthMiddleware(), new RoleMiddleware('admin')]);
}, [new AuthMiddleware()]);
