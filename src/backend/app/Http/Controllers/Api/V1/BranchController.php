<?php

namespace App\Http\Controllers\Api\V1;

use App\Repositories\Contracts\BranchRepositoryInterface;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BranchController extends Controller
{
    public function __construct(
        protected BranchRepositoryInterface $branches,
    ) {}

    public function index(Request $request): JsonResponse
    {
        $branches = $this->branches->all();

        return $this->success($branches->map(fn ($branch) => [
            'id' => $branch->id,
            'name' => $branch->name,
            'address' => $branch->address,
            'phone' => $branch->phone,
        ]));
    }
}