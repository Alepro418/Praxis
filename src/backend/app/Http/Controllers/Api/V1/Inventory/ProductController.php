<?php

namespace App\Http\Controllers\Api\V1\Inventory;

use App\Http\Controllers\Api\V1\Controller;
use App\Http\Requests\Inventory\StoreProductRequest;
use App\Http\Requests\Inventory\UpdateProductRequest;
use App\Http\Resources\Inventory\ProductResource;
use App\Repositories\Contracts\ProductRepositoryInterface;
use App\Services\Inventory\StockService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    public function __construct(
        protected ProductRepositoryInterface $products,
        protected StockService $stockService,
    ) {}

    public function index(Request $request): JsonResponse
    {
        $paginator = $this->products->paginate($request->only([
            'search', 'category_id', 'brand_id', 'is_active', 'per_page', 'page',
        ]));

        $items = $paginator->getCollection()->map(function ($product) {
            return new ProductResource($product->load('category', 'brand'));
        });

        return response()->json([
            'success' => true,
            'data' => $items,
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
            ],
        ]);
    }

    public function store(StoreProductRequest $request): JsonResponse
    {
        $product = $this->products->create($request->validated());

        return $this->success(new ProductResource($product->load('category', 'brand')), 'Producto creado.', 201);
    }

    public function show(Request $request, string $product): JsonResponse
    {
        $model = $this->products->findOrFail($product);

        return $this->success(new ProductResource($model->load('category', 'brand')));
    }

    public function update(UpdateProductRequest $request, string $product): JsonResponse
    {
        $model = $this->products->update($product, $request->validated());

        return $this->success(new ProductResource($model), 'Producto actualizado.');
    }

    public function destroy(string $product): JsonResponse
    {
        $this->products->delete($product);

        return $this->success(null, 'Producto eliminado.');
    }
}