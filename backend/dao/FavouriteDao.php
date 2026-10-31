<?php
require_once __DIR__ . '/BaseDao.php';

class FavouriteDao extends BaseDao
{
    public function __construct()
    {
        parent::__construct('favourites', ['user_id', 'movie_id'], false);
    }
}