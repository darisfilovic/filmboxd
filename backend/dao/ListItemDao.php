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
}