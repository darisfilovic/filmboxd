<?php
require_once __DIR__ . '/BaseDao.php';

class ReviewDao extends BaseDao
{
    public function __construct()
    {
        parent::__construct('reviews', [
            'user_id', 'movie_id', 'rating', 'comment'
        ]);
    }
    public function getByMovieId(int $movieId): array
    {
        $stmt = $this->connection->prepare(
            "SELECT * FROM reviews WHERE movie_id = :movie_id AND status = 'active'"
        );
        $stmt->execute(['movie_id' => $movieId]);
        return $stmt->fetchAll();
    }
}