<?php

namespace App\Http\Controllers\Api\V1\Purchasing;

use App\Http\Controllers\Api\V1\Controller;
use App\Http\Requests\Purchasing\ReceivePurchaseOrderRequest;
use App\Http\Requests\Purchasing\StorePurchaseOrderRequest;
use App\Http\Requests\Purchasing\StoreSupplierRequest;
use App\Http\Resources\Purchasing\PurchaseOrderResource;
use App\Http\Resources\Purchasing\SupplierResource;
use App\Models\PurchaseOrder;
use App\Repositories\Contracts\PurchaseOrderRepositoryInterface;
use App\Repositories\Contracts\SupplierRepositoryInterface;
use App\Services\Purchasing\PurchaseOrderService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SupplierController extends Controller
{
    public function __construct(
        protected SupplierRepositoryInterface $suppliers,
    ) {}

    public function index(Request $request): JsonResponse
    {
        $paginator = $this->suppliers->paginate($request->only(['search', 'is_active', 'per_page', 'page']));

        return response()->json([
            'success' => true,
            'data' => SupplierResource::collection($paginator->items()),
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
            ],
        ]);
    }

    public function all(Request $request): JsonResponse
    {
        return $this->success(SupplierResource::collection($this->suppliers->all()));
    }

    public function store(StoreSupplierRequest $request): JsonResponse
    {
        $supplier = $this->suppliers->create($request->validated());

        return $this->success(new SupplierResource($supplier), 'Proveedor creado.', 201);
    }

    public function show(string $supplier): JsonResponse
    {
        return $this->success(new SupplierResource($this->suppliers->findOrFail($supplier)));
    }

    public function update(StoreSupplierRequest $request, string $supplier): JsonResponse
    {
        $model = $this->suppliers->update($supplier, $request->validated());

        return $this->success(new SupplierResource($model), 'Proveedor actualizado.');
    }

    public function destroy(string $supplier): JsonResponse
    {
        $this->suppliers->delete($supplier);

        return $this->success(null, 'Proveedor eliminado.');
    }
}