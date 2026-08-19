<?php

namespace App\Http\Requests\Inventory;

use Illuminate\Foundation\Http\FormRequest;

class AdjustStockRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'product_id' => ['required', 'uuid', 'exists:products,id'],
            'warehouse_id' => ['required', 'uuid', 'exists:warehouses,id'],
            'quantity' => ['required', 'integer', 'min:-999999999', 'max:999999999'],
            'unit_cost' => ['nullable', 'numeric', 'min:0'],
            'lot_number' => ['nullable', 'string', 'max:50'],
            'expiry_date' => ['nullable', 'date'],
        ];
    }
}