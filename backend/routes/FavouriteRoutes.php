<?php

require_once __DIR__ . '/../services/FavouriteService.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';
Flight::register('favouriteService', 'FavouriteService');
Flight::group('', function () {
    Flight::route('GET /favourites', function () {
        Flight::json(Flight::favouriteService()->getAll(Flight::get('user')));
    });

    Flight::route('GET /favourites/@id:[0-9]+', function ($id) {
        Flight::json(Flight::favouriteService()->getById($id, Flight::get('user')));
    });

    Flight::route('GET /users/@id:[0-9]+/favourites', function ($id) {
        Flight::json(Flight::favouriteService()->getByUserId($id, Flight::get('user')));
    });

    Flight::route('POST /favourites', function () {
        $data = Flight::request()->data->getData();
        $id = Flight::favouriteService()->create($data, Flight::get('user'));
        Flight::json(Flight::favouriteService()->getById($id, Flight::get('user')), 201);
    });

    Flight::route('DELETE /favourites/@id:[0-9]+', function ($id) {
        Flight::favouriteService()->delete($id, Flight::get('user'));
        Flight::json(['message' => 'Favourite removed']);
    });
}, [new AuthMiddleware()]);
