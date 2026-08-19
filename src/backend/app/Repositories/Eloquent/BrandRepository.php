<?php

namespace App\Repositories\Eloquent;

use App\Models\Brand;
use App\Repositories\Contracts\BrandRepositoryInterface;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Model;

class BrandRepository implements BrandRepositoryInterface
{
    public function all(): Collection
    {
        return Brand::orderBy('name')->get();
    }

    public function findOrFail(string $id): Model
    {
        return Brand::findOrFail($id);
    }

    public function create(array $data): Model
    {
        return Brand::create($data);
    }

    public function update(string $id, array $data): Model
    {
        $brand = $this->findOrFail($id);
        $brand->update($data);

        return $brand->fresh();
    }

    public function delete(string $id): bool
    {
        return (bool) $this->findOrFail($id)->delete();
    }
}