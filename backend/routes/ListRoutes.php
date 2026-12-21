<?php

require_once __DIR__ . '/../services/ListService.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';
require_once __DIR__ . '/../middleware/RoleMiddleware.php';
Flight::register('listService', 'ListService');
Flight::group('', function () {
    Flight::route('GET /lists', function () {
        Flight::json(Flight::listService()->getAll(Flight::get('user')));
    });

    Flight::route('GET /lists/@id:[0-9]+', function ($id) {
        Flight::json(Flight::listService()->getById($id, Flight::get('user')));
    });

    Flight::route('POST /lists', function () {
        $data = Flight::request()->data->getData();
        $id = Flight::listService()->create($data, Flight::get('user'));
        Flight::json(Flight::listService()->getById($id, Flight::get('user')), 201);
    });

    Flight::route('PUT /lists/@id:[0-9]+', function ($id) {
        $data = Flight::request()->data->getData();
        Flight::json(Flight::listService()->update($id, $data, Flight::get('user')));
    });

    Flight::route('DELETE /lists/@id:[0-9]+', function ($id) {
        Flight::listService()->delete($id, Flight::get('user'));
        Flight::json(['message' => 'List deleted']);
    });

    Flight::group('', function () {
    Flight::route('PATCH /lists/@id:[0-9]+/restore', function ($id) {
        Flight::listService()->restore($id);
        Flight::json(['message' => 'List restored']);
    });
}, [new AuthMiddleware(), new RoleMiddleware('admin')]);
}, [new AuthMiddleware()]);
