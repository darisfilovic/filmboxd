<?php
require_once __DIR__ . '/../config/Database.php';

class BaseDao {
    protected PDO $connection;
    protected string $table;
    protected array $columns;
    protected bool $softDelete;

    public function __construct(string $table, array $columns, bool $softDelete = true)
    {
        $this->connection = Database::getConnection();
        $this->table = $table;
        $this->columns = $columns;
        $this->softDelete = $softDelete;
    }

    public function getAll(): array{
        $sql = "SELECT * FROM {$this->table}";
        if($this->softDelete) {
            $sql .= " WHERE status = 'active'";
        }
        $stmt = $this->connection->prepare($sql);
        $stmt->execute();
        return $stmt->fetchAll();
    }

    public function getById(int $id): ?array {
        $sql = "SELECT * FROM {$this->table} WHERE id = :id";
        if ($this->softDelete) {
            $sql .= " AND status = 'active'";
        }
        $stmt = $this->connection->prepare($sql);
        $stmt->execute(['id' => $id]);
        return $stmt->fetch() ?: null;
    }

    public function insert(array $data): int {
        $this->validateColumns($data);
        $columnList = implode(', ', array_keys($data));
        $placeholders = implode(', ', array_map(fn($c) => ':' . $c, array_keys($data)));
        $sql = "INSERT INTO {$this->table} ($columnList) VALUES ($placeholders)";
        $stmt = $this->connection->prepare($sql);
        $stmt->execute($data);
        return (int)$this->connection->lastInsertId();
    }

    public function update(int $id, array $data): bool {
        $this->validateColumns($data);
        $setPart = implode(', ', array_map(fn($c) => "$c = :$c", array_keys($data)));
        $sql = "UPDATE {$this->table} SET $setPart WHERE id = :id";
        if ($this->softDelete) {
            $sql .= " AND status = 'active'";
        }
        $stmt = $this->connection->prepare($sql);
        $stmt->execute($data + ['id' => $id]);
        return $stmt->rowCount() > 0;
    }

    private function validateColumns(array $data): void {
        if (empty($data)) {
            throw new InvalidArgumentException("No data provided.");
        }
        foreach ($data as $column => $value){
            if (!in_array($column, $this->columns, true)) {
                throw new InvalidArgumentException("Invalid column: $column");
            }
        }
    }
}