<?php

namespace App\Repositories\Eloquent;

use App\Models\Supplier;
use App\Repositories\Contracts\SupplierRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Model;

class SupplierRepository implements SupplierRepositoryInterface
{
    public function paginate(array $filters = []): LengthAwarePaginator
    {
        return Supplier::query()
            ->when($filters['search'] ?? null, function ($query, $search) {
                $query->where(function ($q) use ($search) {
                    $q->where('business_name', 'ilike', "%{$search}%")
                        ->orWhere('rif', 'ilike', "%{$search}%")
                        ->orWhere('contact_name', 'ilike', "%{$search}%")
                        ->orWhere('email', 'ilike', "%{$search}%");
                });
            })
            ->when(($filters['is_active'] ?? null) !== null, fn ($query, $active) => $query->where('is_active', $active))
            ->orderBy('business_name')
            ->paginate($filters['per_page'] ?? 15);
    }

    public function all(): Collection
    {
        return Supplier::where('is_active', true)->orderBy('business_name')->get();
    }

    public function find(string $id): ?Model
    {
        return Supplier::find($id);
    }

    public function findOrFail(string $id): Model
    {
        return Supplier::findOrFail($id);
    }

    public function create(array $data): Model
    {
        return Supplier::create($data);
    }

    public function update(string $id, array $data): Model
    {
        $supplier = $this->findOrFail($id);
        $supplier->update($data);

        return $supplier->fresh();
    }

    public function delete(string $id): bool
    {
        return (bool) $this->findOrFail($id)->delete();
    }
}