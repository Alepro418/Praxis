<?php

namespace App\Http\Controllers\Api\V1\Inventory;

use App\Http\Controllers\Api\V1\Controller;
use App\Http\Requests\Inventory\StoreBrandRequest;
use App\Http\Resources\Inventory\BrandResource;
use App\Repositories\Contracts\BrandRepositoryInterface;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BrandController extends Controller
{
    public function __construct(
        protected BrandRepositoryInterface $brands,
    ) {}

    public function index(Request $request): JsonResponse
    {
        return $this->success(BrandResource::collection($this->brands->all()));
    }

    public function store(StoreBrandRequest $request): JsonResponse
    {
        $brand = $this->brands->create($request->validated());

        return $this->success(new BrandResource($brand), 'Marca creada.', 201);
    }

    public function update(StoreBrandRequest $request, string $brand): JsonResponse
    {
        $model = $this->brands->update($brand, $request->validated());

        return $this->success(new BrandResource($model), 'Marca actualizada.');
    }

    public function destroy(string $brand): JsonResponse
    {
        $this->brands->delete($brand);

        return $this->success(null, 'Marca eliminada.');
    }
}