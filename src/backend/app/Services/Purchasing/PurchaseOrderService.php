<?php

namespace App\Services\Purchasing;

use App\Models\PurchaseOrder;
use App\Models\PurchaseOrderItem;
use App\Models\StockMovement;
use App\Repositories\Contracts\PurchaseOrderRepositoryInterface;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class PurchaseOrderService
{
    public function __construct(
        protected PurchaseOrderRepositoryInterface $orders,
    ) {}

    /**
     * Crea una orden de compra en estado DRAFT junto a sus ítems y totales.
     *
     * @param  array{items: array<int, array{product_id: string, quantity: int, unit_price: float}>}  $data
     */
    public function create(array $data): PurchaseOrder
    {
        $items = $this->prepareItems($data['items']);

        return $this->orders->createWithItems([
            'supplier_id' => $data['supplier_id'],
            'branch_id' => $data['branch_id'],
            'warehouse_id' => $data['warehouse_id'],
            'order_date' => $data['order_date'],
            'expected_delivery_date' => $data['expected_delivery_date'] ?? null,
            'status' => PurchaseOrder::STATUS_DRAFT,
            'supplier_status' => PurchaseOrder::SUPPLIER_STATUS_PENDING,
            'subtotal' => collect($items)->sum('subtotal'),
            'discount' => $data['discount'] ?? 0,
            'tax' => $this->calculateTax($items),
            'total' => collect($items)->sum('subtotal') + $this->calculateTax($items) - ($data['discount'] ?? 0),
            'supplier_notes' => $data['supplier_notes'] ?? null,
        ], $items);
    }

    public function send(PurchaseOrder $order): PurchaseOrder
    {
        if ($order->status !== PurchaseOrder::STATUS_DRAFT) {
            throw ValidationException::withMessages([
                'status' => ['Solo las órdenes en borrador pueden enviarse.'],
            ]);
        }

        return $this->orders->updateStatus($order->id, PurchaseOrder::STATUS_SENT);
    }

    /**
     * Recibe la mercancía de una orden de compra y registra los movimientos de
     * stock entrantes por cada línea.
     *
     * @param  array{items?: array<int, array{purchase_order_item_id: string, received_quantity: int}>}  $data
     */
    public function receive(PurchaseOrder $order, array $data): PurchaseOrder
    {
        if ($order->status !== PurchaseOrder::STATUS_SENT && $order->status !== PurchaseOrder::STATUS_RECEIVED) {
            throw ValidationException::withMessages([
                'status' => ['La orden debe estar enviada para recibir mercancía.'],
            ]);
        }

        $requested = $data['items'] ?? null;
        $byItemId = collect($requested)->keyBy('purchase_order_item_id');

        return DB::transaction(function () use ($order, $byItemId) {
            foreach ($order->items as $item) {
                $receiving = $byItemId->get($item->id);

                if ($requested && ! $receiving) {
                    continue;
                }

                $quantity = $requested
                    ? (int) ($receiving['received_quantity'] ?? 0)
                    : $item->quantity - $item->received_quantity;

                if ($quantity <= 0) {
                    continue;
                }

                $remaining = $item->quantity - $item->received_quantity;
                if ($quantity > $remaining) {
                    throw ValidationException::withMessages([
                        "items.{$item->id}.received_quantity" => ["La cantidad a recibir excede el pendiente ({$remaining})."],
                    ]);
                }

                /** @var PurchaseOrderItem $item */
                $item->increment('received_quantity', $quantity);

                StockMovement::create([
                    'company_id' => $order->company_id,
                    'product_id' => $item->product_id,
                    'warehouse_id' => $order->warehouse_id,
                    'document_type' => StockMovement::DOC_PURCHASE,
                    'document_id' => $order->id,
                    'movement_type' => StockMovement::MOVEMENT_IN,
                    'quantity' => $quantity,
                    'unit_cost' => $item->unit_price,
                    'lot_number' => $this->extractLot($item, $byItemId),
                ]);
            }

            $fullyReceived = $order->items->every(fn ($item) => $item->received_quantity >= $item->quantity);

            $order->update([
                'status' => $fullyReceived ? PurchaseOrder::STATUS_RECEIVED : PurchaseOrder::STATUS_SENT,
                'supplier_status' => $fullyReceived
                    ? PurchaseOrder::SUPPLIER_STATUS_RECEIVED
                    : PurchaseOrder::SUPPLIER_STATUS_DESPATCHED,
            ]);

            return $order->fresh(['supplier', 'branch', 'warehouse', 'items.product']);
        });
    }

    protected function prepareItems(array $items): array
    {
        return collect($items)->map(function (array $item) {
            $quantity = (int) ($item['quantity'] ?? 0);
            $unitPrice = (float) ($item['unit_price'] ?? 0);

            if ($quantity <= 0) {
                throw ValidationException::withMessages([
                    'items' => ['La cantidad de cada línea debe ser mayor que cero.'],
                ]);
            }

            return [
                'product_id' => $item['product_id'],
                'quantity' => $quantity,
                'unit_price' => $unitPrice,
                'subtotal' => round($quantity * $unitPrice, 2),
            ];
        })->all();
    }

    protected function calculateTax(array $items): float
    {
        $productIds = collect($items)->pluck('product_id')->all();

        $taxes = \App\Models\Product::whereIn('id', $productIds)
            ->pluck('tax_percentage', 'id');

        return round(collect($items)->sum(function ($item) use ($taxes) {
            return $item['subtotal'] * ($taxes[$item['product_id']] ?? 0) / 100;
        }), 2);
    }

    protected function extractLot(PurchaseOrderItem $item, \Illuminate\Support\Collection $byItemId): ?string
    {
        $entry = $byItemId->get($item->id);

        return $entry['lot_number'] ?? null;
    }
}