<?php
require_once __DIR__ . '/../dao/GenreDao.php';

class GenreService
{
    private GenreDao $genreDao;

    public function __construct()
    {
        $this->genreDao = new GenreDao();
    }
    public function getAll(): array
    {
        return $this->genreDao->getAll();
    }
    public function getById(int $id): array
    {
        $genre = $this->genreDao->getById($id);
        if ($genre === null) {
            throw new RuntimeException('Genre not found', 404);
        }
        return $genre;
    }
    public function create(array $data): int
    {
        $this->validate($data);
        $data = ['name' => trim($data['name'])];
        try {
            return $this->genreDao->insert($data);
        } catch (PDOException $e) {
            throw $this->translateDbError($e);
        }
    }

    public function update(int $id, array $data): array
    {
        $this->getById($id);
        $this->validate($data);
        try {
            $this->genreDao->update($id, ['name' => trim($data['name'])]);
        } catch (PDOException $e) {
            throw $this->translateDbError($e);
        }
        return $this->getById($id);
    }

    public function delete(int $id): void
    {
        $this->getById($id);
        $this->genreDao->delete($id);
    }

    public function restore(int $id): void
    {
        if (!$this->genreDao->restore($id)) {
            throw new RuntimeException('Deleted genre not found', 404);
        }
    }

    private function translateDbError(PDOException $e): Throwable
    {
        if (($e->errorInfo[1] ?? null) === 1062) {
            return new InvalidArgumentException('A genre with this name already exists');
        }
        return $e;
    }
    private function validate(array $data): void
    {
        if (!isset($data['name']) || !is_string($data['name']) || trim($data['name']) === '') {
            throw new InvalidArgumentException('Name is required');
        }
        if (mb_strlen(trim($data['name'])) > 128) {
            throw new InvalidArgumentException('Name must be at most 128 characters');
        }
    }
}