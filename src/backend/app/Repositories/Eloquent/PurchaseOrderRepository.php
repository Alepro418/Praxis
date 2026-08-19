<?php

namespace App\Repositories\Eloquent;

use App\Models\PurchaseOrder;
use App\Repositories\Contracts\PurchaseOrderRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;

class PurchaseOrderRepository implements PurchaseOrderRepositoryInterface
{
    public function paginate(array $filters = []): LengthAwarePaginator
    {
        return PurchaseOrder::query()
            ->with(['supplier', 'branch', 'warehouse'])
            ->when($filters['supplier_id'] ?? null, fn ($query, $supplierId) => $query->where('supplier_id', $supplierId))
            ->when($filters['status'] ?? null, fn ($query, $status) => $query->where('status', $status))
            ->when($filters['from'] ?? null, fn ($query, $from) => $query->whereDate('order_date', '>=', $from))
            ->when($filters['to'] ?? null, fn ($query, $to) => $query->whereDate('order_date', '<=', $to))
            ->orderByDesc('order_date')
            ->paginate($filters['per_page'] ?? 15);
    }

    public function find(string $id): ?Model
    {
        return PurchaseOrder::with(['supplier', 'branch', 'warehouse', 'items.product'])->find($id);
    }

    public function findOrFail(string $id): Model
    {
        return PurchaseOrder::with(['supplier', 'branch', 'warehouse', 'items.product'])->findOrFail($id);
    }

    public function createWithItems(array $data, array $items): Model
    {
        return DB::transaction(function () use ($data, $items) {
            /** @var PurchaseOrder $order */
            $order = PurchaseOrder::create($data);

            foreach ($items as $item) {
                $order->items()->create($item);
            }

            return $order->load(['supplier', 'branch', 'warehouse', 'items.product']);
        });
    }

    public function updateStatus(string $id, string $status): Model
    {
        $order = $this->findOrFail($id);
        $order->update(['status' => $status]);

        return $order;
    }

    public function delete(string $id): bool
    {
        return (bool) $this->findOrFail($id)->delete();
    }
}