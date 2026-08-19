<?php

namespace App\Repositories\Eloquent;

use App\Models\Product;
use App\Repositories\Contracts\ProductRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Auth;

class ProductRepository implements ProductRepositoryInterface
{
    public function paginate(array $filters = []): LengthAwarePaginator
    {
        return Product::query()
            ->with(['category', 'brand'])
            ->when($filters['search'] ?? null, function ($query, $search) {
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'ilike', "%{$search}%")
                        ->orWhere('code', 'ilike', "%{$search}%")
                        ->orWhere('description', 'ilike', "%{$search}%");
                });
            })
            ->when($filters['category_id'] ?? null, fn ($query, $categoryId) => $query->where('category_id', $categoryId))
            ->when($filters['brand_id'] ?? null, fn ($query, $brandId) => $query->where('brand_id', $brandId))
            ->when(($filters['is_active'] ?? null) !== null, fn ($query, $active) => $query->where('is_active', $active))
            ->orderBy('name')
            ->paginate($filters['per_page'] ?? 15);
    }

    public function find(string $id): ?Model
    {
        return Product::with(['category', 'brand'])->find($id);
    }

    public function findOrFail(string $id): Model
    {
        return Product::with(['category', 'brand'])->findOrFail($id);
    }

    public function create(array $data): Model
    {
        return Product::create($data);
    }

    public function update(string $id, array $data): Model
    {
        $product = $this->findOrFail($id);
        $product->update($data);

        return $product->fresh(['category', 'brand']);
    }

    public function delete(string $id): bool
    {
        return (bool) $this->findOrFail($id)->delete();
    }

    public function findByCode(string $code, string $companyId): ?Model
    {
        return Product::where('code', $code)
            ->where('company_id', $companyId)
            ->first();
    }

    public function search(string $term): Collection
    {
        $companyId = Auth::user()->company_id;

        return Product::where('company_id', $companyId)
            ->where('is_active', true)
            ->where(function ($q) use ($term) {
                $q->where('name', 'ilike', "%{$term}%")
                    ->orWhere('code', 'ilike', "%{$term}%");
            })
            ->orderBy('name')
            ->limit(20)
            ->get();
    }
}