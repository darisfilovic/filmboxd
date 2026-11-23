<?php
require_once __DIR__ . '/../dao/MovieGenreDao.php';

class MovieGenreService
{
    private MovieGenreDao $movieGenreDao;

    public function __construct()
    {
        $this->movieGenreDao = new MovieGenreDao();
    }

    public function getAll(): array
    {
        return $this->movieGenreDao->getAll();
    }

    public function getGenresByMovie(int $movieId): array
    {
        return $this->movieGenreDao->getGenresByMovie($movieId);
    }

    public function getMoviesByGenre(int $genreId): array
    {
        return $this->movieGenreDao->getMoviesByGenre($genreId);
    }

    public function create(array $data): array
    {
        foreach (['movie_id', 'genre_id'] as $field) {
            if (!isset($data[$field]) || filter_var($data[$field], FILTER_VALIDATE_INT) === false || $data[$field] < 1) {
                throw new InvalidArgumentException("$field must be a positive integer");
            }
        }
        $link = ['movie_id' => (int)$data['movie_id'], 'genre_id' => (int)$data['genre_id']];
        try {
            $this->movieGenreDao->insert($link);
        } catch (PDOException $e) {
            throw $this->translateDbError($e);
        }
        return $link;
    }

    public function delete(int $movieId, int $genreId): void
    {
        if (!$this->movieGenreDao->deleteLink($movieId, $genreId)) {
            throw new RuntimeException('Movie-genre link not found', 404);
        }
    }

    private function translateDbError(PDOException $e): Throwable
    {
        $mysqlCode = $e->errorInfo[1] ?? null;
        if ($mysqlCode === 1062) {
            return new InvalidArgumentException('This movie already has this genre');
        }
        if ($mysqlCode === 1452) {
            return new InvalidArgumentException('Movie or genre does not exist');
        }
        return $e;
    }
}