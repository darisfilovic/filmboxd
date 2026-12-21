<?php
require_once __DIR__ . '/BaseDao.php';

class ListDao extends BaseDao
{
    public function __construct()
    {
        parent::__construct('lists', [
            'user_id', 'title', 'description', 'is_public'
        ]);
    }

    public function getVisibleTo(int $userId): array
    {
        $stmt = $this->connection->prepare(
            "SELECT * FROM lists WHERE status = 'active' AND (is_public = 1 OR user_id = :user_id)"
        );
        $stmt->execute(['user_id' => $userId]);
        return $stmt->fetchAll();
    }
}