<?php

namespace App\Http\Resources\Inventory;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class StockMovementResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'product_id' => $this->product_id,
            'warehouse_id' => $this->warehouse_id,
            'document_type' => $this->document_type,
            'document_id' => $this->document_id,
            'movement_type' => $this->movement_type,
            'quantity' => $this->quantity,
            'unit_cost' => $this->unit_cost,
            'lot_number' => $this->lot_number,
            'expiry_date' => $this->expiry_date?->toDateString(),
            'product' => $this->whenLoaded('product', fn () => [
                'id' => $this->product->id,
                'name' => $this->product->name,
                'code' => $this->product->code,
            ]),
            'warehouse' => $this->whenLoaded('warehouse', fn () => [
                'id' => $this->warehouse->id,
                'name' => $this->warehouse->name,
            ]),
            'created_at' => $this->created_at?->toISOString(),
        ];
    }
}