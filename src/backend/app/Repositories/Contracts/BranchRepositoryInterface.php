<?php

namespace App\Repositories\Contracts;

use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Model;

interface BranchRepositoryInterface
{
    public function all(): Collection;

    public function findOrFail(string $id): Model;

    public function create(array $data): Model;
}