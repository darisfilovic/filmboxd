<?php
require_once __DIR__ . '/BaseDao.php';

class ListItemDao extends BaseDao 
{
    public function __construct()
    {
        parent::__construct('list_items', [
            'list_id', 'movie_id'
        ]);
    }
    public function getByListId(int $listId): array
    {
        $stmt = $this->connection->prepare(
            "SELECT * FROM list_items WHERE list_id = :list_id AND status = 'active'"
        );
        $stmt->execute(['list_id' => $listId]);
        return $stmt->fetchAll();
    }

    public function getVisibleTo(int $userId): array
    {
        $stmt = $this->connection->prepare(
            "SELECT li.* FROM list_items li
             JOIN lists l ON l.id = li.list_id
             WHERE li.status = 'active' AND l.status = 'active'
               AND (l.is_public = 1 OR l.user_id = :user_id)"
        );
        $stmt->execute(['user_id' => $userId]);
        return $stmt->fetchAll();
    }

    public function getDeletedByListAndMovie(int $listId, int $movieId): ?array
    {
        $stmt = $this->connection->prepare(
            "SELECT * FROM list_items WHERE list_id = :list_id AND movie_id = :movie_id AND status = 'deleted'"
        );
        $stmt->execute(['list_id' => $listId, 'movie_id' => $movieId]);
        return $stmt->fetch() ?: null;
    }
}