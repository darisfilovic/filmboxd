<?php
require_once __DIR__ . '/LogService.php';

class TmdbService
{
    private const BASE_URL = 'https://api.themoviedb.org/3';
    private const IMAGE_URL = 'https://image.tmdb.org/t/p/';
    private const UNAVAILABLE = 'Movie database is temporarily unavailable, please try again later';
    private string $token;

    public function __construct()
    {
        $config = require __DIR__ . '/../config/config.php';
        $this->token = $config['tmdb']['read_token'] ?? '';
    }

    public function search(string $query): array
    {
        $query = trim($query);
        if (mb_strlen($query) < 2 || mb_strlen($query) > 100) {
            throw new InvalidArgumentException('Search query must be between 2 and 100 characters');
        }
        $data = $this->request('/search/movie', ['query' => $query, 'include_adult' => 'false']);
        return array_map(fn($movie) => $this->mapMovie($movie), array_slice($data['results'] ?? [], 0, 10));
    }

    public function getMovie(int $tmdbId): array
    {
        $data = $this->request("/movie/$tmdbId", ['append_to_response' => 'credits']);
        $movie = $this->mapMovie($data);
        $movie['tagline'] = !empty($data['tagline']) ? $data['tagline'] : null;
        $movie['director'] = null;
        foreach ($data['credits']['crew'] ?? [] as $person) {
            if (($person['job'] ?? '') === 'Director') {
                $movie['director'] = $person['name'];
                break;
            }
        }
        return $movie;
    }

    private function mapMovie(array $data): array
    {
        return [
            'tmdb_id' => $data['id'] ?? null,
            'title' => $data['title'] ?? null,
            'release_year' => !empty($data['release_date']) ? (int)substr($data['release_date'], 0, 4) : null,
            'poster_url' => !empty($data['poster_path']) ? self::IMAGE_URL . 'w500' . $data['poster_path'] : null,
            'backdrop_url' => !empty($data['backdrop_path']) ? self::IMAGE_URL . 'w1280' . $data['backdrop_path'] : null,
            'description' => !empty($data['overview']) ? $data['overview'] : null,
        ];
    }

    private function request(string $path, array $params): array
    {
        if ($this->token === '') {
            LogService::error('TMDB read token is not configured');
            throw new RuntimeException(self::UNAVAILABLE, 503);
        }
        $start = microtime(true);
        $curl = curl_init(self::BASE_URL . $path . '?' . http_build_query($params));
        curl_setopt_array($curl, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_CONNECTTIMEOUT => 3,
            CURLOPT_TIMEOUT => 5,
            CURLOPT_HTTPHEADER => ['Authorization: Bearer ' . $this->token, 'Accept: application/json'],
        ]);
        $body = curl_exec($curl);
        $status = curl_getinfo($curl, CURLINFO_RESPONSE_CODE);
        $curlError = curl_error($curl);
        curl_close($curl);
        $ms = (int) round((microtime(true) - $start) * 1000);

        if ($body === false) {
            LogService::error("TMDB GET $path failed after {$ms}ms: $curlError");
            throw new RuntimeException(self::UNAVAILABLE, 503);
        }
        LogService::info("TMDB GET $path $status {$ms}ms");
        if ($status === 404) {
            throw new RuntimeException('Movie not found on TMDB', 404);
        }
        $data = json_decode($body, true);
        if ($status !== 200 || !is_array($data)) {
            LogService::error("TMDB GET $path unexpected response: HTTP $status");
            throw new RuntimeException(self::UNAVAILABLE, 503);
        }
        return $data;
    }
}