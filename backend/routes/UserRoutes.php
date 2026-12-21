<?php

require_once __DIR__ . '/../services/UserService.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';
require_once __DIR__ . '/../middleware/RoleMiddleware.php';
Flight::register('userService', 'UserService');
Flight::group('', function () {
    Flight::route('GET /users', function () {
        Flight::json(Flight::userService()->getAll());
    });

    Flight::route('GET /users/@id:[0-9]+', function ($id) {
        Flight::json(Flight::userService()->getById($id));
    });

    Flight::route('POST /users', function () {
        $data = Flight::request()->data->getData();
        $id = Flight::userService()->create($data);
        Flight::json(Flight::userService()->getById($id), 201);
    });

    Flight::route('PUT /users/@id:[0-9]+', function ($id) {
        $data = Flight::request()->data->getData();
        Flight::json(Flight::userService()->update($id, $data));
    });

    Flight::route('DELETE /users/@id:[0-9]+', function ($id) {
        Flight::userService()->delete($id);
        Flight::json(['message' => 'User deleted']);
    });

    Flight::route('PATCH /users/@id:[0-9]+/restore', function ($id) {
        Flight::userService()->restore($id);
        Flight::json(['message' => 'User restored']);
    });
}, [new AuthMiddleware(), new RoleMiddleware('admin')]);
