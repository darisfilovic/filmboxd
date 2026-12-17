<?php

require_once __DIR__ . '/../services/AuthService.php';

Flight::register('authService', 'AuthService');

Flight::route('POST /auth/login', function () {
    $data = Flight::request()->data->getData();
    Flight::json(Flight::authService()->login($data));
});
