<?php

namespace App\Repositories\Eloquent;

use App\Models\StockMovement;
use App\Repositories\Contracts\StockMovementRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Auth;

class StockMovementRepository implements StockMovementRepositoryInterface
{
    public function paginate(array $filters = []): LengthAwarePaginator
    {
        return StockMovement::query()
            ->with(['product', 'warehouse'])
            ->when($filters['product_id'] ?? null, fn ($query, $productId) => $query->where('product_id', $productId))
            ->when($filters['warehouse_id'] ?? null, fn ($query, $warehouseId) => $query->where('warehouse_id', $warehouseId))
            ->when($filters['movement_type'] ?? null, fn ($query, $type) => $query->where('movement_type', $type))
            ->when($filters['from'] ?? null, fn ($query, $from) => $query->whereDate('created_at', '>=', $from))
            ->when($filters['to'] ?? null, fn ($query, $to) => $query->whereDate('created_at', '<=', $to))
            ->orderByDesc('created_at')
            ->paginate($filters['per_page'] ?? 20);
    }

    public function create(array $data): Model
    {
        return StockMovement::create($data);
    }

    public function getStockByWarehouse(string $productId): array
    {
        return StockMovement::query()
            ->where('product_id', $productId)
            ->select('warehouse_id')
            ->selectRaw('SUM(CASE WHEN movement_type = ? THEN quantity ELSE -quantity END) as stock', [StockMovement::MOVEMENT_IN])
            ->groupBy('warehouse_id')
            ->pluck('stock', 'warehouse_id')
            ->map(fn ($stock) => (int) $stock)
            ->all();
    }
}