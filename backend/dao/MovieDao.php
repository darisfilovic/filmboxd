<?php

require_once __DIR__ . '/BaseDao.php';

class MovieDao extends BaseDao {
    public function __construct() {
        parent::__construct('movies', [
            'title', 'release_year', 'poster_url', 'backdrop_url',
            'tagline', 'director', 'description', 'tmdb_id'
        ]);
    }
}