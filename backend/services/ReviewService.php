<?php
require_once __DIR__ . '/../dao/ReviewDao.php';

class ReviewService
{
    private ReviewDao $reviewDao;

    public function __construct()
    {
        $this->reviewDao = new ReviewDao();
    }

    public function getAll(): array
    {
        return $this->reviewDao->getAll();
    }

    public function getByMovieId(int $movieId): array
    {
        return $this->reviewDao->getByMovieId($movieId);
    }

    public function getById(int $id): array
    {
        $review = $this->reviewDao->getById($id);
        if ($review === null) {
            throw new RuntimeException('Review not found', 404);
        }
        return $review;
    }

    public function create(array $data, array $user): int
    {
        if (!isset($data['movie_id']) || filter_var($data['movie_id'], FILTER_VALIDATE_INT) === false || $data['movie_id'] < 1) {
            throw new InvalidArgumentException('movie_id must be a positive integer');
        }
        if (!isset($data['rating'])) {
            throw new InvalidArgumentException('Rating is required');
        }
        $this->validate($data);

        $insertData = [
            'user_id' => (int)$user['id'],
            'movie_id' => (int)$data['movie_id'],
            'rating' => (int)$data['rating'],
            'comment' => $data['comment'] ?? null,
        ];
        try {
            // The UNIQUE (user_id, movie_id) key also counts deleted reviews,
            // so a review the user deleted earlier is restored and overwritten instead of inserted again.
            $deleted = $this->reviewDao->getDeletedByUserAndMovie($insertData['user_id'], $insertData['movie_id']);
            if ($deleted !== null) {
                $id = (int)$deleted['id'];
                $this->reviewDao->restore($id);
                $this->reviewDao->update($id, ['rating' => $insertData['rating'], 'comment' => $insertData['comment']]);
                return $id;
            }
            return $this->reviewDao->insert($insertData);
        } catch (PDOException $e) {
            throw $this->translateDbError($e);
        }
    }

    public function update(int $id, array $data, array $user): array
    {
        $review = $this->getById($id);
        if ((int)$review['user_id'] !== (int)$user['id']) {
            throw new RuntimeException('You can only edit your own review', 403);
        }
        $this->validate($data);

        $updateData = array_intersect_key($data, ['rating' => true, 'comment' => true]);
        if (empty($updateData)) {
            throw new InvalidArgumentException('Provide rating or comment to update');
        }
        $this->reviewDao->update($id, $updateData);
        return $this->getById($id);
    }

    public function delete(int $id, array $user): void
    {
        $review = $this->getById($id);
        if ((int)$review['user_id'] !== (int)$user['id'] && $user['role'] !== 'admin') {
            throw new RuntimeException('You can only delete your own review', 403);
        }
        $this->reviewDao->delete($id);
    }

    public function restore(int $id): void
    {
        if (!$this->reviewDao->restore($id)) {
            throw new RuntimeException('Deleted review not found', 404);
        }
    }

    private function translateDbError(PDOException $e): Throwable
    {
        $mysqlCode = $e->errorInfo[1] ?? null;
        if ($mysqlCode === 1062) {
            return new InvalidArgumentException('You have already reviewed this movie');
        }
        if ($mysqlCode === 1452) {
            return new InvalidArgumentException('User or movie does not exist');
        }
        return $e;
    }

    private function validate(array $data): void
    {
        if (isset($data['rating'])) {
            $rating = filter_var($data['rating'], FILTER_VALIDATE_INT);
            if ($rating === false || $rating < 1 || $rating > 5) {
                throw new InvalidArgumentException('Rating must be between 1 and 5');
            }
        }
        if (isset($data['comment']) && (!is_string($data['comment']) || mb_strlen($data['comment']) > 2000)) {
            throw new InvalidArgumentException('Comment must be text of at most 2000 characters');
        }
    }
}
