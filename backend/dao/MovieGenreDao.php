<?php
require_once __DIR__ . '/BaseDao.php';

class MovieGenreDao extends BaseDao
{
    public function __construct()
    {
        parent::__construct('movie_genres', [
            'movie_id', 'genre_id'
        ], false);
    }
    public function getById(int $id): ?array
    {
        throw new LogicException("movie_genres has no id column.");
    }
    public function update(int $id, array $data): bool
    {
        throw new LogicException("movie_genres rows are not updated.");
    }
    public function delete(int $id): bool
    {
        throw new LogicException("Use deleteLink(movieId, genreId) for movie_genres.");
    }
    public function restore(int $id): bool
    {
        throw new LogicException("movie_genres does not support restore.");
    }
    public function getGenresByMovie(int $movieId): array
    {
        $sql = "
        SELECT g.id, g.name 
        FROM {$this->table} mg
        JOIN genres g ON g.id = mg.genre_id
        WHERE mg.movie_id = :movie_id AND g.status = 'active'
        ORDER BY g.name";
        $stmt = $this->connection->prepare($sql);
        $stmt->execute(['movie_id' => $movieId]);
        return $stmt->fetchAll();
    }
    public function getMoviesByGenre(int $genreId): array
    {
        $sql = "
        SELECT m.id, m.title, m.release_year
        FROM {$this->table} mg
        JOIN movies m ON m.id = mg.movie_id
        WHERE mg.genre_id = :genre_id AND m.status = 'active'
        ORDER BY m.title";
        $stmt = $this->connection->prepare($sql);
        $stmt->execute(['genre_id' => $genreId]);
        return $stmt->fetchAll();
    }
    public function deleteLink(int $movieId, int $genreId): bool
    {
        $sql = "DELETE FROM {$this->table} WHERE movie_id = :movie_id AND genre_id = :genre_id";
        $stmt = $this->connection->prepare($sql);
        $stmt->execute(['movie_id' => $movieId, 'genre_id' => $genreId]);
        return $stmt->rowCount() > 0;
    }
}