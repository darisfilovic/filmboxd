<?php
require_once __DIR__ . '/BaseDao.php';

class ListItemDao extends BaseDao 
{
    public function __construct()
    {
        parent::__construct('list_items', [
            'list_id', 'movie_id'
        ]);
    }
}