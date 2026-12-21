<?php
require_once __DIR__ . '/BaseDao.php';

class FavouriteDao extends BaseDao
{
    public function __construct()
    {
        parent::__construct('favourites', ['user_id', 'movie_id'], false);
    }
    // Only favourites of films that are not deleted: the user cannot see the others,
    // so they are not shown and do not count toward the limit of 4.
    public function getByUserId(int $userId): array
    {
        $stmt = $this->connection->prepare(
            "SELECT f.* FROM favourites f
             JOIN movies m ON m.id = f.movie_id AND m.status = 'active'
             WHERE f.user_id = :user_id
             ORDER BY f.created_at"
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