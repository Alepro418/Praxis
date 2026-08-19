<?php

namespace App\Http\Controllers\Api\V1\Inventory;

use App\Http\Controllers\Api\V1\Controller;
use App\Http\Requests\Inventory\AdjustStockRequest;
use App\Http\Resources\Inventory\StockMovementResource;
use App\Repositories\Contracts\StockMovementRepositoryInterface;
use App\Services\Inventory\StockService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class StockMovementController extends Controller
{
    public function __construct(
        protected StockMovementRepositoryInterface $movements,
        protected StockService $stockService,
    ) {}

    public function index(Request $request): JsonResponse
    {
        $paginator = $this->movements->paginate($request->only([
            'product_id', 'warehouse_id', 'movement_type', 'from', 'to', 'per_page', 'page',
        ]));

        return response()->json([
            'success' => true,
            'data' => StockMovementResource::collection($paginator->items()),
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
            ],
        ]);
    }

    public function adjust(AdjustStockRequest $request): JsonResponse
    {
        $movement = $this->stockService->adjust($request->validated());

        return $this->success(new StockMovementResource($movement->load('product', 'warehouse')), 'Ajuste de inventario registrado.', 201);
    }
}