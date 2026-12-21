<?php
require_once __DIR__ . '/../dao/ListDao.php';

class ListService
{
    private ListDao $listDao;

    public function __construct()
    {
        $this->listDao = new ListDao();
    }

    public function getAll(array $user): array
    {
        if ($user['role'] === 'admin') {
            return $this->listDao->getAll();
        }
        return $this->listDao->getVisibleTo((int)$user['id']);
    }

    public function getById(int $id, array $user): array
    {
        $list = $this->listDao->getById($id);
        // A private list of another user answers 404, so its existence is not revealed.
        if ($list === null || !$this->canView($list, $user)) {
            throw new RuntimeException('List not found', 404);
        }
        return $list;
    }

    private function canView(array $list, array $user): bool
    {
        return (bool)$list['is_public']
            || (int)$list['user_id'] === (int)$user['id']
            || $user['role'] === 'admin';
    }

    public function create(array $data, array $user): int
    {
        $this->validate($data, true);

        $insertData = array_intersect_key($data, ['title' => true, 'description' => true, 'is_public' => true]);
        $insertData['user_id'] = (int)$user['id'];
        $insertData['title'] = trim($insertData['title']);
        if (isset($insertData['is_public'])) {
            $insertData['is_public'] = $this->toBool($insertData['is_public']);
        }
        try {
            return $this->listDao->insert($insertData);
        } catch (PDOException $e) {
            throw $this->translateDbError($e);
        }
    }

    public function update(int $id, array $data, array $user): array
    {
        $list = $this->getById($id, $user);
        if ((int)$list['user_id'] !== (int)$user['id']) {
            throw new RuntimeException('You can only edit your own list', 403);
        }
        $this->validate($data, false);

        $updateData = array_intersect_key($data, ['title' => true, 'description' => true, 'is_public' => true]);
        if (empty($updateData)) {
            throw new InvalidArgumentException('Provide title, description or is_public to update');
        }
        if (isset($updateData['title'])) {
            $updateData['title'] = trim($updateData['title']);
        }
        if (isset($updateData['is_public'])) {
            $updateData['is_public'] = $this->toBool($updateData['is_public']);
        }
        $this->listDao->update($id, $updateData);
        return $this->getById($id, $user);
    }

    public function delete(int $id, array $user): void
    {
        $list = $this->getById($id, $user);
        if ((int)$list['user_id'] !== (int)$user['id'] && $user['role'] !== 'admin') {
            throw new RuntimeException('You can only delete your own list', 403);
        }
        $this->listDao->delete($id);
    }

    public function restore(int $id): void
    {
        if (!$this->listDao->restore($id)) {
            throw new RuntimeException('Deleted list not found', 404);
        }
    }

    private function toBool($value): bool
    {
        return filter_var($value, FILTER_VALIDATE_BOOLEAN);
    }

    private function translateDbError(PDOException $e): Throwable
    {
        if (($e->errorInfo[1] ?? null) === 1452) {
            return new InvalidArgumentException('User does not exist');
        }
        return $e;
    }

    private function validate(array $data, bool $isCreate): void
    {
        if ($isCreate || array_key_exists('title', $data)) {
            if (!isset($data['title']) || !is_string($data['title']) || trim($data['title']) === '') {
                throw new InvalidArgumentException('Title is required');
            }
            if (mb_strlen(trim($data['title'])) > 64) {
                throw new InvalidArgumentException('Title must be at most 64 characters');
            }
        }
        if (isset($data['description']) && (!is_string($data['description']) || mb_strlen($data['description']) > 256)) {
            throw new InvalidArgumentException('Description must be text of at most 256 characters');
        }
        if (isset($data['is_public']) && filter_var($data['is_public'], FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE) === null) {
            throw new InvalidArgumentException('is_public must be true or false');
        }
    }
}
