<?php

require_once __DIR__ . '/../services/AuthService.php';

class AuthMiddleware
{
    public function before(array $params): void
    {
        $header = Flight::request()->getHeader('Authorization');

        if (!str_starts_with($header, 'Bearer ')) {
            throw new RuntimeException('Missing or invalid Authorization header', 401);
        }

        $token = substr($header, 7);
        Flight::set('user', Flight::authService()->decodeToken($token));
    }
}
