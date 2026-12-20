<?php
require_once __DIR__ . '/BaseDao.php';

class ReviewDao extends BaseDao
{
    public function __construct()
    {
        parent::__construct('reviews', [
            'user_id',
            'movie_id',
            'rating',
            'comment'
        ]);
    }
    public function getByMovieId(int $movieId): array
    {
        $stmt = $this->connection->prepare(
            "SELECT r.*, u.user_name FROM reviews r
             JOIN users u ON u.id = r.user_id
             WHERE r.movie_id = :movie_id AND r.status = 'active'
             ORDER BY r.created_at DESC"
        );
        $stmt->execute(['movie_id' => $movieId]);
        return $stmt->fetchAll();
    }
}
