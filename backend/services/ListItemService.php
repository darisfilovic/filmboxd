<?php
require_once __DIR__ . '/../dao/ListItemDao.php';
require_once __DIR__ . '/ListService.php';
class ListItemService
{
    private ListItemDao $listItemDao;
    private ListService $listService;

    public function __construct()
    {
        $this->listItemDao = new ListItemDao();
        $this->listService = new ListService();
    }

    public function getAll(array $user): array
    {
        if ($user['role'] === 'admin') {
            return $this->listItemDao->getAll();
        }
        return $this->listItemDao->getVisibleTo((int)$user['id']);
    }

    public function getByListId(int $listId, array $user): array
    {
        // Throws 404 when the list does not exist or the user may not see it.
        $this->listService->getById($listId, $user);
        return $this->listItemDao->getByListId($listId);
    }

    public function getById(int $id, array $user): array
    {
        $item = $this->listItemDao->getById($id);
        if ($item === null) {
            throw new RuntimeException('List item not found', 404);
        }
        try {
            $this->listService->getById((int)$item['list_id'], $user);
        } catch (RuntimeException $e) {
            if ($e->getCode() === 404) {
                throw new RuntimeException('List item not found', 404);
            }
            throw $e;
        }
        return $item;
    }

    public function create(array $data, array $user): int
    {
        foreach (['list_id', 'movie_id'] as $field) {
            if (!isset($data[$field]) || filter_var($data[$field], FILTER_VALIDATE_INT) === false || $data[$field] < 1) {
                throw new InvalidArgumentException("$field must be a positive integer");
            }
        }
        $this->assertListOwner((int)$data['list_id'], $user);
        try {
            // The UNIQUE (list_id, movie_id) key also counts removed items,
            // so a movie removed from the list earlier is restored instead of inserted again.
            $deleted = $this->listItemDao->getDeletedByListAndMovie((int)$data['list_id'], (int)$data['movie_id']);
            if ($deleted !== null) {
                $this->listItemDao->restore((int)$deleted['id']);
                return (int)$deleted['id'];
            }
            return $this->listItemDao->insert([
                'list_id' => (int)$data['list_id'],
                'movie_id' => (int)$data['movie_id'],
            ]);
        } catch (PDOException $e) {
            throw $this->translateDbError($e);
        }
    }

    public function delete(int $id, array $user): void
    {
        $item = $this->getById($id, $user);
        $this->assertListOwner((int)$item['list_id'], $user);
        $this->listItemDao->delete($id);
    }

    public function restore(int $id): void
    {
        if (!$this->listItemDao->restore($id)) {
            throw new RuntimeException('Deleted list item not found', 404);
        }
    }

    private function assertListOwner(int $listId, array $user): void
    {
        $list = $this->listService->getById($listId, $user);
        if ((int)$list['user_id'] !== (int)$user['id']) {
            throw new RuntimeException('You can only change your own list', 403);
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
