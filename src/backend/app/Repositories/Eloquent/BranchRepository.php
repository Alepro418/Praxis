<?php

namespace App\Repositories\Eloquent;

use App\Models\Branch;
use App\Repositories\Contracts\BranchRepositoryInterface;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Model;

class BranchRepository implements BranchRepositoryInterface
{
    public function all(): Collection
    {
        return Branch::orderBy('name')->get();
    }

    public function findOrFail(string $id): Model
    {
        return Branch::findOrFail($id);
    }

    public function create(array $data): Model
    {
        return Branch::create($data);
    }
}