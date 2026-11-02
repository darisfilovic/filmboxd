<?php
require_once __DIR__ . '/BaseDao.php';

class ListDao extends BaseDao
{
    public function __construct()
    {
        parent::__construct('lists', [
            'user_id', 'title', 'description', 'is_public'
        ]);
    }
}