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
    // Active reviews with the author's user name (needed by the home page and the admin panel).
    public function getAll(): array
    {
        $stmt = $this->connection->prepare(
            "SELECT r.*, u.user_name FROM reviews r
             JOIN users u ON u.id = r.user_id
             WHERE r.status = 'active'
             ORDER BY r.created_at DESC"
        );
        $stmt->execute();
        return $stmt->fetchAll();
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

    public function getDeletedByUserAndMovie(int $userId, int $movieId): ?array
    {
        $stmt = $this->connection->prepare(
            "SELECT * FROM reviews WHERE user_id = :user_id AND movie_id = :movie_id AND status = 'deleted'"
        );
        $stmt->execute(['user_id' => $userId, 'movie_id' => $movieId]);
        return $stmt->fetch() ?: null;
    }
}
