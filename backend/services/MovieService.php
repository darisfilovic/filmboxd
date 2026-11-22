<?php
require_once __DIR__ . '/../dao/MovieDao.php';

class MovieService
{
    private MovieDao $movieDao;

    public function __construct()
    {
        $this->movieDao = new MovieDao();
    }

    public function getAll() : array
    {
        return $this->movieDao->getAll();
    }

    public function getById(int $id): array
    {
        $movie = $this->movieDao->getById($id);
        if($movie === null) {
            throw new RuntimeException('Movie not found', 404);
        }
        return $movie;
    }

    public function create(array $data): int
    {
        $this->validate($data, true);
        $data['title'] = trim($data['title']);
        return $this->insertMovie($data);
    }

    public function update(int $id, array $data): array
    {
        $this->getById($id);
        $this->validate($data, false);
        if (isset($data['title'])) {
            $data['title'] = trim($data['title']);
        }
        try {
            $this->movieDao->update($id, $data);
        } catch (PDOException $e) {
            $this->translateDbError($e);
        }
        return $this->getById($id);
    }

    public function restore(int $id): void
    {
        if (!$this->movieDao->restore($id)) {
            throw new RuntimeException('Deleted movie not found', 404);
        }
    }

    public function delete(int $id): void
    {
        $this->getById($id);
        $this->movieDao->delete($id);
    }
    
    private function insertMovie(array $data): int
    {
        try{
            return $this->movieDao->insert($data);
        } catch (PDOException $e) {
            throw $this->translateDbError($e);
        }
    }

    private function translateDbError(PDOException $e): Throwable
    {
        if ($e->getCode() === '23000') {
            return new InvalidArgumentException('A movie with this TMDB id already exists');
        }
        return $e;
    }
    private function validate(array $data, bool $isCreate): void
    {
        if ($isCreate || array_key_exists('title', $data)) {
            if (!isset($data['title']) || !is_string($data['title']) || trim($data['title']) === '') {
                throw new InvalidArgumentException('Title is required');
            }
            if (mb_strlen(trim($data['title'])) > 256) {
                throw new InvalidArgumentException('Title must be at most 256 characters');
            }
        }

        if (isset($data['release_year'])) {
            $year = filter_var($data['release_year'], FILTER_VALIDATE_INT);
            $maxYear = (int)date('Y') + 5;
            if ($year === false || $year < 1888 || $year > $maxYear) {
                throw new InvalidArgumentException("Release year must be between 1888 and $maxYear");
            }
        }

        if (isset($data['tmdb_id']) && (filter_var($data['tmdb_id'], FILTER_VALIDATE_INT) === false || $data['tmdb_id'] < 1)) {
            throw new InvalidArgumentException('TMDB id must be a positive integer');
        }

        foreach (['tagline', 'director'] as $field) {
            if (isset($data[$field]) && mb_strlen((string)$data[$field]) > 255) {
                throw new InvalidArgumentException("$field must be at most 255 characters");
            }
        }
    }
}