<?php

namespace App\Repositories\Eloquent;

use App\Models\Warehouse;
use App\Repositories\Contracts\WarehouseRepositoryInterface;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Model;

class WarehouseRepository implements WarehouseRepositoryInterface
{
    public function all(): Collection
    {
        return Warehouse::with('branch')->orderBy('name')->get();
    }

    public function findOrFail(string $id): Model
    {
        return Warehouse::findOrFail($id);
    }

    public function create(array $data): Model
    {
        return Warehouse::create($data);
    }

    public function update(string $id, array $data): Model
    {
        $warehouse = $this->findOrFail($id);
        $warehouse->update($data);

        return $warehouse->fresh('branch');
    }

    public function delete(string $id): bool
    {
        return (bool) $this->findOrFail($id)->delete();
    }
}