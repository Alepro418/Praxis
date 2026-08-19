<?php

namespace App\Repositories\Contracts;

use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Model;

interface PurchaseOrderRepositoryInterface
{
    public function paginate(array $filters = []): LengthAwarePaginator;

    public function find(string $id): ?Model;

    public function findOrFail(string $id): Model;

    public function createWithItems(array $data, array $items): Model;

    public function updateStatus(string $id, string $status): Model;

    public function delete(string $id): bool;
}