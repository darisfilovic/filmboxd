<?php

class RoleMiddleware
{
    private string $role;

    public function __construct(string $role)
    {
        $this->role = $role;
    }

    public function before(array $params): void
    {
        $user = Flight::get('user');

        if ($user['role'] !== $this->role) {
            throw new RuntimeException('Forbidden', 403);
        }
    }
}