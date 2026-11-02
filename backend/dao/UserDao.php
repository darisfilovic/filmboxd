<?php
require_once __DIR__ . '/BaseDao.php';

class UserDao extends BaseDao
{
    public function __construct()
    {
        parent::__construct('users', [
            'email', 'user_name', 'password_hash', 'role'
        ]);
        $this->selectColumns = 'id, email, user_name, role, created_at, status';
    }
    public function getByEmail(string $email): ?array
    {
        $sql = "SELECT * FROM {$this->table} WHERE email = :email AND status = 'active'";
        $stmt = $this->connection->prepare($sql);
        $stmt->execute(['email' => $email]);
        return $stmt->fetch() ?: null;
    }
}