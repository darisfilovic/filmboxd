<?php
require_once __DIR__ . '/BaseDao.php';

class FavouriteDao extends BaseDao
{
    public function __construct()
    {
        parent::__construct('favourites', ['user_id', 'movie_id'], false);
    }
    public function getByUserId(int $userId): array
    {
        $stmt = $this->connection->prepare(
            "SELECT * FROM favourites WHERE user_id = :user_id ORDER BY created_at"
        );
        $stmt->execute(['user_id' => $userId]);
        return $stmt->fetchAll();
    }

    // Locks the user's row until the transaction ends (used by FavouriteService::create).
    public function lockUser(int $userId): void
    {
        $stmt = $this->connection->prepare("SELECT id FROM users WHERE id = :id FOR UPDATE");
        $stmt->execute(['id' => $userId]);
    }
}