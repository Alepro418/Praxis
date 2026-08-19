<?php

namespace App\Http\Resources\Inventory;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'company_id' => $this->company_id,
            'category_id' => $this->category_id,
            'brand_id' => $this->brand_id,
            'code' => $this->code,
            'name' => $this->name,
            'description' => $this->description,
            'unit_type' => $this->unit_type,
            'is_service' => $this->is_service,
            'weight' => $this->weight,
            'volume' => $this->volume,
            'tax_percentage' => $this->tax_percentage,
            'min_stock' => $this->min_stock,
            'max_stock' => $this->max_stock,
            'is_active' => $this->is_active,
            'stock' => $this->is_service ? null : $this->currentStock(),
            'category' => $this->whenLoaded('category', fn () => new CategoryResource($this->category)),
            'brand' => $this->whenLoaded('brand', fn () => new BrandResource($this->brand)),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}