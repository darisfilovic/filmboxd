<?php

require_once __DIR__ . '/../services/TmdbService.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';
require_once __DIR__ . '/../middleware/RoleMiddleware.php';
Flight::register('tmdbService', 'TmdbService');
Flight::group('', function () {
    Flight::route('GET /tmdb/search', function () {
        $query = Flight::request()->query['q'] ?? '';
        Flight::json(Flight::tmdbService()->search((string)$query));
    });

    Flight::route('GET /tmdb/movies/@id:[0-9]+', function ($id) {
        Flight::json(Flight::tmdbService()->getMovie($id));
    });
}, [new AuthMiddleware(), new RoleMiddleware('admin')]);
