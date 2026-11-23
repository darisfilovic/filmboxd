<?php
require_once __DIR__ . '/../dao/ListItemDao.php';

class ListItemService
{
    private ListItemDao $listItemDao;

    public function __construct()
    {
        $this->listItemDao = new ListItemDao();
    }

    public function getAll(): array
    {
        return $this->listItemDao->getAll();
    }

    public function getByListId(int $listId): array
    {
        return $this->listItemDao->getByListId($listId);
    }

    public function getById(int $id): array
    {
        $item = $this->listItemDao->getById($id);
        if ($item === null) {
            throw new RuntimeException('List item not found', 404);
        }
        return $item;
    }

    public function create(array $data): int
    {
        foreach (['list_id', 'movie_id'] as $field) {
            if (!isset($data[$field]) || filter_var($data[$field], FILTER_VALIDATE_INT) === false || $data[$field] < 1) {
                throw new InvalidArgumentException("$field must be a positive integer");
            }
        }
        try {
            return $this->listItemDao->insert([
                'list_id' => (int)$data['list_id'],
                'movie_id' => (int)$data['movie_id'],
            ]);
        } catch (PDOException $e) {
            throw $this->translateDbError($e);
        }
    }

    public function delete(int $id): void
    {
        $this->getById($id);
        $this->listItemDao->delete($id);
    }

    public function restore(int $id): void
    {
        if (!$this->listItemDao->restore($id)) {
            throw new RuntimeException('Deleted list item not found', 404);
        }
    }

    private function translateDbError(PDOException $e): Throwable
    {
        $mysqlCode = $e->errorInfo[1] ?? null;
        if ($mysqlCode === 1062) {
            return new InvalidArgumentException('This movie is already in the list');
        }
        if ($mysqlCode === 1452) {
            return new InvalidArgumentException('List or movie does not exist');
        }
        return $e;
    }
}