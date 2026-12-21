<?php
require_once __DIR__ . '/../config/Database.php';

class BaseDao 
{
    protected PDO $connection;
    protected string $table;
    protected array $columns;
    protected bool $softDelete;
    protected string $selectColumns = '*';

    public function __construct(string $table, array $columns, bool $softDelete = true)
    {
        $this->connection = Database::getConnection();
        $this->table = $table;
        $this->columns = $columns;
        $this->softDelete = $softDelete;
    }

    public function getAll(): array
    {
        $sql = "SELECT {$this->selectColumns} FROM {$this->table}";
        if($this->softDelete) {
            $sql .= " WHERE status = 'active'";
        }
        $stmt = $this->connection->prepare($sql);
        $stmt->execute();
        return $stmt->fetchAll();
    }

    public function getById(int $id): ?array 
    {
        $sql = "SELECT {$this->selectColumns} FROM {$this->table} WHERE id = :id";
        if ($this->softDelete) {
            $sql .= " AND status = 'active'";
        }
        $stmt = $this->connection->prepare($sql);
        $stmt->execute(['id' => $id]);
        return $stmt->fetch() ?: null;
    }

    public function insert(array $data): int 
    {
        $this->validateColumns($data);
        $data = $this->normalizeBooleans($data);
        $columnList = implode(', ', array_keys($data));
        $placeholders = implode(', ', array_map(fn($c) => ':' . $c, array_keys($data)));
        $sql = "INSERT INTO {$this->table} ($columnList) VALUES ($placeholders)";
        $stmt = $this->connection->prepare($sql);
        $stmt->execute($data);
        return (int)$this->connection->lastInsertId();
    }

    public function update(int $id, array $data): bool 
    {
        $this->validateColumns($data);
        $data = $this->normalizeBooleans($data);
        $setPart = implode(', ', array_map(fn($c) => "$c = :$c", array_keys($data)));
        $sql = "UPDATE {$this->table} SET $setPart WHERE id = :id";
        if ($this->softDelete) {
            $sql .= " AND status = 'active'";
        }
        $stmt = $this->connection->prepare($sql);
        $stmt->execute($data + ['id' => $id]);
        return $stmt->rowCount() > 0;
    }

    private function validateColumns(array $data): void 
    {
        if (empty($data)) {
            throw new InvalidArgumentException("No data provided.");
        }
        foreach ($data as $column => $value){
            if (!in_array($column, $this->columns, true)) {
                throw new InvalidArgumentException("Invalid column: $column");
            }
        }
    }

    public function delete (int $id): bool 
    {
        if ($this->softDelete) {
            $sql = "UPDATE {$this->table} SET status = 'deleted' WHERE id = :id AND status = 'active'";
        } else {
            $sql = "DELETE FROM {$this->table} WHERE id = :id";
        }
        $stmt = $this->connection->prepare($sql);
        $stmt->execute(['id' => $id]);
        return $stmt->rowCount() > 0;
    }

    public function restore(int $id): bool 
    {
        if(!$this->softDelete){
            throw new LogicException("Table {$this->table} does not support restore.");
        }
        $sql = "UPDATE {$this->table} SET status = 'active' WHERE id = :id AND status = 'deleted'";
        $stmt = $this->connection->prepare($sql);
        $stmt->execute(['id' => $id]);
        return $stmt->rowCount() > 0;
    }

    // Transactions on the shared connection (all DAO classes use the same PDO object).
    public function beginTransaction(): void
    {
        $this->connection->beginTransaction();
    }

    public function commit(): void
    {
        $this->connection->commit();
    }

    public function rollBack(): void
    {
        if ($this->connection->inTransaction()) {
            $this->connection->rollBack();
        }
    }

    private function normalizeBooleans(array $data): array
    {
        return array_map(fn($v) => is_bool($v) ? (int)$v : $v, $data);
    }
}