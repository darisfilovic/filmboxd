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
}