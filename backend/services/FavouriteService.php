<?php
require_once __DIR__ . '/../dao/FavouriteDao.php';

class FavouriteService
{
    private const MAX_FAVOURITES = 4;
    private FavouriteDao $favouriteDao;

    public function __construct()
    {
        $this->favouriteDao = new FavouriteDao();
    }

    // An admin sees all favourites, a member only their own.
    public function getAll(array $user): array
    {
        if ($this->isAdmin($user)) {
            return $this->favouriteDao->getAll();
        }
        return $this->favouriteDao->getByUserId((int)$user['id']);
    }

    public function getByUserId(int $userId, array $user): array
    {
        if (!$this->isAdmin($user) && $userId !== (int)$user['id']) {
            throw new RuntimeException('You can only see your own favourites', 403);
        }
        return $this->favouriteDao->getByUserId($userId);
    }

    public function getById(int $id, array $user): array
    {
        $favourite = $this->findById($id);
        if (!$this->isAdmin($user) && (int)$favourite['user_id'] !== (int)$user['id']) {
            throw new RuntimeException('You can only see your own favourites', 403);
        }
        return $favourite;
    }

    public function create(array $data, array $user): int
    {
        if (!isset($data['movie_id']) || filter_var($data['movie_id'], FILTER_VALIDATE_INT) === false || $data['movie_id'] < 1) {
            throw new InvalidArgumentException('movie_id must be a positive integer');
        }
        $userId = (int)$user['id'];

        // Count and insert in one transaction. lockUser() locks the user's row, so a second
        // request for the same user waits here until the first one commits. Without the lock two
        // parallel requests could both count 3 favourites and both insert (race condition).
        $this->favouriteDao->beginTransaction();
        try {
            $this->favouriteDao->lockUser($userId);
            if (count($this->favouriteDao->getByUserId($userId)) >= self::MAX_FAVOURITES) {
                throw new InvalidArgumentException('You can have at most ' . self::MAX_FAVOURITES . ' favourite movies');
            }
            $id = $this->favouriteDao->insert([
                'user_id' => $userId,
                'movie_id' => (int)$data['movie_id'],
            ]);
            $this->favouriteDao->commit();
            return $id;
        } catch (Throwable $e) {
            $this->favouriteDao->rollBack();
            if ($e instanceof PDOException) {
                throw $this->translateDbError($e);
            }
            throw $e;
        }
    }

    public function delete(int $id, array $user): void
    {
        $favourite = $this->findById($id);
        if ((int)$favourite['user_id'] !== (int)$user['id']) {
            throw new RuntimeException('You can only remove your own favourite', 403);
        }
        $this->favouriteDao->delete($id);
    }
    private function findById(int $id): array
    {
        $favourite = $this->favouriteDao->getById($id);
        if ($favourite === null) {
            throw new RuntimeException('Favourite not found', 404);
        }
        return $favourite;
    }

    private function isAdmin(array $user): bool
    {
        return ($user['role'] ?? '') === 'admin';
    }

    private function translateDbError(PDOException $e): Throwable
    {
        $mysqlCode = $e->errorInfo[1] ?? null;
        if ($mysqlCode === 1062) {
            return new InvalidArgumentException('This movie is already in your favourites');
        }
        if ($mysqlCode === 1452) {
            return new InvalidArgumentException('User or movie does not exist');
        }
        return $e;
    }
}
