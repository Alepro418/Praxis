<?php

namespace App\Http\Controllers\Api\V1\Inventory;

use App\Http\Controllers\Api\V1\Controller;
use App\Http\Requests\Inventory\StoreWarehouseRequest;
use App\Http\Resources\Inventory\WarehouseResource;
use App\Repositories\Contracts\WarehouseRepositoryInterface;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class WarehouseController extends Controller
{
    public function __construct(
        protected WarehouseRepositoryInterface $warehouses,
    ) {}

    public function index(Request $request): JsonResponse
    {
        return $this->success(WarehouseResource::collection($this->warehouses->all()));
    }

    public function store(StoreWarehouseRequest $request): JsonResponse
    {
        $warehouse = $this->warehouses->create($request->validated());

        return $this->success(new WarehouseResource($warehouse), 'Almacén creado.', 201);
    }

    public function update(StoreWarehouseRequest $request, string $warehouse): JsonResponse
    {
        $model = $this->warehouses->update($warehouse, $request->validated());

        return $this->success(new WarehouseResource($model), 'Almacén actualizado.');
    }

    public function destroy(string $warehouse): JsonResponse
    {
        $this->warehouses->delete($warehouse);

        return $this->success(null, 'Almacén eliminado.');
    }
}