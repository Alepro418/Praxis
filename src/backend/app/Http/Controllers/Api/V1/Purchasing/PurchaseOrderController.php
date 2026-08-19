<?php

namespace App\Http\Controllers\Api\V1\Purchasing;

use App\Http\Controllers\Api\V1\Controller;
use App\Http\Requests\Purchasing\ReceivePurchaseOrderRequest;
use App\Http\Requests\Purchasing\StorePurchaseOrderRequest;
use App\Http\Resources\Purchasing\PurchaseOrderResource;
use App\Repositories\Contracts\PurchaseOrderRepositoryInterface;
use App\Services\Purchasing\PurchaseOrderService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PurchaseOrderController extends Controller
{
    public function __construct(
        protected PurchaseOrderRepositoryInterface $orders,
        protected PurchaseOrderService $orderService,
    ) {}

    public function index(Request $request): JsonResponse
    {
        $paginator = $this->orders->paginate($request->only([
            'supplier_id', 'status', 'from', 'to', 'per_page', 'page',
        ]));

        return response()->json([
            'success' => true,
            'data' => PurchaseOrderResource::collection($paginator->items()),
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
            ],
        ]);
    }

    public function store(StorePurchaseOrderRequest $request): JsonResponse
    {
        $order = $this->orderService->create($request->validated());

        return $this->success(new PurchaseOrderResource($order), 'Orden de compra creada.', 201);
    }

    public function show(string $purchaseOrder): JsonResponse
    {
        return $this->success(new PurchaseOrderResource($this->orders->findOrFail($purchaseOrder)));
    }

    public function send(string $purchaseOrder): JsonResponse
    {
        $order = $this->orders->findOrFail($purchaseOrder);
        $updated = $this->orderService->send($order);

        return $this->success(new PurchaseOrderResource($updated), 'Orden de compra enviada al proveedor.');
    }

    public function receive(ReceivePurchaseOrderRequest $request, string $purchaseOrder): JsonResponse
    {
        $order = $this->orders->findOrFail($purchaseOrder);
        $updated = $this->orderService->receive($order, $request->validated());

        return $this->success(new PurchaseOrderResource($updated), 'Mercancía recibida. Stock actualizado.');
    }
}