<?php
require_once __DIR__ . '/../dao/UserDao.php';
require_once __DIR__ . '/UserService.php';
require_once __DIR__ . '/LogService.php';

use Firebase\JWT\JWT;
use Firebase\JWT\Key;

class AuthService
{
    // bcrypt hash of a throwaway string (not a secret). login() checks the password against it when
    // the email is unknown, so a wrong email takes as long as a wrong password and the response time
    // does not show which emails have an account.
    private const DUMMY_HASH = '$2y$10$1CAbdFWgvsM/WON9LV.sq.vFTCTeXIbgYFL4dD0D8XQ4.AGSRZ8au';

    private UserDao $userDao;
    private UserService $userService;
    private string $secret;
    private int $expiresIn;

    public function __construct()
    {
        $this->userDao = new UserDao();
        $this->userService = new UserService();
        $config = require __DIR__ . '/../config/config.php';
        $this->secret = $config['jwt']['secret'] ?? '';
        $this->expiresIn = (int) ($config['jwt']['expires_in'] ?? 3600);
    }

    public function login(array $data): array
    {
        if (
            !isset($data['email'], $data['password'])
            || !is_string($data['email']) || !is_string($data['password'])
            || trim($data['email']) === '' || $data['password'] === ''
        ) {
            throw new InvalidArgumentException('Email and password are required');
        }

        $email = strtolower(trim($data['email']));
        $user = $this->userDao->getByEmail($email);

        $hash = $user === null ? self::DUMMY_HASH : $user['password_hash'];
        if (!password_verify($data['password'], $hash) || $user === null) {
            throw new RuntimeException('Invalid email or password', 401);
        }
        unset($user['password_hash']);
        LogService::info("Login user={$user['id']} role={$user['role']}");

        return [
            'token' => $this->createToken($user),
            'user' => $user,
        ];
    }

    public function register(array $data): array
    {
        $id = $this->userService->create($data);
        LogService::info("Registration user=$id role=member");

        return $this->userService->getById($id);
    }

    public function decodeToken(string $token): array
    {
        try {
            $decoded = JWT::decode($token, new Key($this->secret, 'HS256'));
        } catch (Exception $e) {
            throw new RuntimeException('Invalid or expired token', 401);
        }

        // The token can outlive a change to the account: load the current row,
        // so a deleted user is rejected and the role comes from the database.
        $user = $this->userDao->getById((int) ($decoded->user->id ?? 0));
        if ($user === null) {
            throw new RuntimeException('Invalid or expired token', 401);
        }

        return [
            'id' => (int) $user['id'],
            'user_name' => $user['user_name'],
            'role' => $user['role'],
        ];
    }

    private function createToken(array $user): string
    {
        if ($this->secret === '') {
            throw new RuntimeException('JWT secret is not configured');
        }

        $now = time();
        $payload = [
            'iat' => $now,
            'exp' => $now + $this->expiresIn,
            'user' => [
                'id' => (int) $user['id'],
                'user_name' => $user['user_name'],
                'role' => $user['role'],
            ],
        ];
        return JWT::encode($payload, $this->secret, 'HS256');
    }
}
