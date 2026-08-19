<?php

namespace App\Http\Controllers\Api\V1\Inventory;

use App\Http\Controllers\Api\V1\Controller;
use App\Http\Requests\Inventory\StoreCategoryRequest;
use App\Http\Resources\Inventory\CategoryResource;
use App\Repositories\Contracts\CategoryRepositoryInterface;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CategoryController extends Controller
{
    public function __construct(
        protected CategoryRepositoryInterface $categories,
    ) {}

    public function index(Request $request): JsonResponse
    {
        $categories = $this->categories->all();

        return $this->success(CategoryResource::collection($categories));
    }

    public function store(StoreCategoryRequest $request): JsonResponse
    {
        $category = $this->categories->create($request->validated());

        return $this->success(new CategoryResource($category), 'Categoría creada.', 201);
    }

    public function update(StoreCategoryRequest $request, string $category): JsonResponse
    {
        $model = $this->categories->update($category, $request->validated());

        return $this->success(new CategoryResource($model), 'Categoría actualizada.');
    }

    public function destroy(string $category): JsonResponse
    {
        $this->categories->delete($category);

        return $this->success(null, 'Categoría eliminada.');
    }
}