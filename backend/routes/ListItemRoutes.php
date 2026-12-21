<?php

require_once __DIR__ . '/../services/ListItemService.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';
require_once __DIR__ . '/../middleware/RoleMiddleware.php';
Flight::register('listItemService', 'ListItemService');
Flight::group('', function () {
    Flight::route('GET /list-items', function () {
        Flight::json(Flight::listItemService()->getAll(Flight::get('user')));
    });

    Flight::route('GET /list-items/@id:[0-9]+', function ($id) {
        Flight::json(Flight::listItemService()->getById($id, Flight::get('user')));
    });

    Flight::route('GET /lists/@id:[0-9]+/items', function ($id) {
        Flight::json(Flight::listItemService()->getByListId($id, Flight::get('user')));
    });

    Flight::route('POST /list-items', function () {
        $data = Flight::request()->data->getData();
        $id = Flight::listItemService()->create($data, Flight::get('user'));
        Flight::json(Flight::listItemService()->getById($id, Flight::get('user')), 201);
    });

    Flight::route('DELETE /list-items/@id:[0-9]+', function ($id) {
        Flight::listItemService()->delete($id, Flight::get('user'));
        Flight::json(['message' => 'List item deleted']);
    });

    Flight::group('', function () {
    Flight::route('PATCH /list-items/@id:[0-9]+/restore', function ($id) {
        Flight::listItemService()->restore($id);
        Flight::json(['message' => 'List item restored']);
    });
}, [new AuthMiddleware(), new RoleMiddleware('admin')]);
}, [new AuthMiddleware()]);
