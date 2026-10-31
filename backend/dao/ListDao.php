<?php
require_once __DIR__ . '/BaseDao.php';

class ListDao extends BaseDao
{
    public function __construct()
    {
        parent::__construct('lists', [
            'title', 'description', 'is_public'
        ]);
    }
}