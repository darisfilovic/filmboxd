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

    public function getAll(): array
    {
        return $this->favouriteDao->getAll();
    }

    public function getByUserId(int $userId): array
    {
        return $this->favouriteDao->getByUserId($userId);
    }

    public function getById(int $id): array
    {
        $favourite = $this->favouriteDao->getById($id);
        if ($favourite === null) {
            throw new RuntimeException('Favourite not found', 404);
        }
        return $favourite;
    }

    public function create(array $data, array $user): int
    {
        if (!isset($data['movie_id']) || filter_var($data['movie_id'], FILTER_VALIDATE_INT) === false || $data['movie_id'] < 1) {
            throw new InvalidArgumentException('movie_id must be a positive integer');
        }
        $userId = (int)$user['id'];
        if (count($this->favouriteDao->getByUserId($userId)) >= self::MAX_FAVOURITES) {
            throw new InvalidArgumentException('You can have at most ' . self::MAX_FAVOURITES . ' favourite movies');
        }
        try {
            return $this->favouriteDao->insert([
                'user_id' => $userId,
                'movie_id' => (int)$data['movie_id'],
            ]);
        } catch (PDOException $e) {
            throw $this->translateDbError($e);
        }
    }

    public function delete(int $id, array $user): void
    {
        $favourite = $this->getById($id);
        if ((int)$favourite['user_id'] !== (int)$user['id']) {
            throw new RuntimeException('You can only remove your own favourite', 403);
        }
        $this->favouriteDao->delete($id);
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
