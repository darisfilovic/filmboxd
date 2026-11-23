<?php
require_once __DIR__ . '/../dao/UserDao.php';

class UserService
{
    private UserDao $userDao;

    public function __construct()
    {
        $this->userDao = new UserDao();
    }

    public function getAll(): array
    {
        return $this->userDao->getAll();
    }

    public function getById(int $id): array
    {
        $user = $this->userDao->getById($id);
        if ($user === null) {
            throw new RuntimeException('User not found', 404);
        }
        return $user;
    }

    public function create(array $data): int
    {
        $this->validate($data, true);

        $insertData = [
            'email' => strtolower(trim($data['email'])),
            'user_name' => trim($data['user_name']),
            'password_hash' => password_hash($data['password'], PASSWORD_DEFAULT),
            'role' => 'member',
        ];
        try {
            return $this->userDao->insert($insertData);
        } catch (PDOException $e) {
            throw $this->translateDbError($e);
        }
    }

    public function update(int $id, array $data): array
    {
        $this->getById($id);
        $this->validate($data, false);

        $updateData = [];
        if (isset($data['email'])) {
            $updateData['email'] = strtolower(trim($data['email']));
        }
        if (isset($data['user_name'])) {
            $updateData['user_name'] = trim($data['user_name']);
        }
        if (isset($data['role'])) {
            $updateData['role'] = $data['role'];
        }
        if (isset($data['password'])) {
            $updateData['password_hash'] = password_hash($data['password'], PASSWORD_DEFAULT);
        }
        if (empty($updateData)) {
            throw new InvalidArgumentException('Provide email, user_name, password or role to update');
        }
        try {
            $this->userDao->update($id, $updateData);
        } catch (PDOException $e) {
            throw $this->translateDbError($e);
        }
        return $this->getById($id);
    }

    public function delete(int $id): void
    {
        $this->getById($id);
        $this->userDao->delete($id);
    }

    public function restore(int $id): void
    {
        if (!$this->userDao->restore($id)) {
            throw new RuntimeException('Deleted user not found', 404);
        }
    }

    private function translateDbError(PDOException $e): Throwable
    {
        if (($e->errorInfo[1] ?? null) === 1062) {
            $detail = $e->errorInfo[2] ?? '';
            if (str_contains($detail, "key 'users.email'")) {
                return new InvalidArgumentException('A user with this email already exists');
            }
            return new InvalidArgumentException('This username is already taken');
        }
        return $e;
    }

    private function validate(array $data, bool $isCreate): void
    {
        if ($isCreate || array_key_exists('email', $data)) {
            if (!isset($data['email']) || !is_string($data['email'])
                || filter_var(trim($data['email']), FILTER_VALIDATE_EMAIL) === false
                || mb_strlen(trim($data['email'])) > 255) {
                throw new InvalidArgumentException('A valid email is required');
            }
        }
        if ($isCreate || array_key_exists('user_name', $data)) {
            if (!isset($data['user_name']) || !is_string($data['user_name'])
                || mb_strlen(trim($data['user_name'])) < 3 || mb_strlen(trim($data['user_name'])) > 64) {
                throw new InvalidArgumentException('Username must be between 3 and 64 characters');
            }
        }
        if ($isCreate || array_key_exists('password', $data)) {
            if (!isset($data['password']) || !is_string($data['password'])
                || strlen($data['password']) < 8 || strlen($data['password']) > 72) {
                throw new InvalidArgumentException('Password must be between 8 and 72 characters');
            }
        }
        if (isset($data['role']) && !in_array($data['role'], ['admin', 'member'], true)) {
            throw new InvalidArgumentException('Role must be admin or member');
        }
    }
}