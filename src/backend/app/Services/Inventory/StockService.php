<?php

namespace App\Services\Inventory;

use App\Models\Product;
use App\Models\StockMovement;
use App\Repositories\Contracts\StockMovementRepositoryInterface;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class StockService
{
    public function __construct(
        protected StockMovementRepositoryInterface $movements,
    ) {}

    /**
     * Registra un ajuste manual de inventario (ADJUSTMENT).
     *
     * @param  array{product_id: string, warehouse_id: string, quantity: int, reason: string, unit_cost?: float|null}  $data
     */
    public function adjust(array $data): StockMovement
    {
        $product = Product::findOrFail($data['product_id']);
        $quantity = (int) $data['quantity'];

        if ($quantity === 0) {
            throw ValidationException::withMessages([
                'quantity' => ['La cantidad debe ser distinta de cero.'],
            ]);
        }

        if ($quantity < 0 && $product->is_service) {
            throw ValidationException::withMessages([
                'product_id' => ['No se puede registrar stock negativo para un servicio.'],
            ]);
        }

        $movementType = $quantity > 0 ? StockMovement::MOVEMENT_IN : StockMovement::MOVEMENT_OUT;
        $absQuantity = abs($quantity);

        if ($movementType === StockMovement::MOVEMENT_OUT) {
            $available = $product->currentStock($data['warehouse_id']);
            if ($absQuantity > $available) {
                throw ValidationException::withMessages([
                    'quantity' => ["Stock insuficiente en el almacén. Disponible: {$available}."],
                ]);
            }
        }

        return DB::transaction(function () use ($data, $product, $movementType, $absQuantity) {
            return $this->movements->create([
                'company_id' => $product->company_id,
                'product_id' => $product->id,
                'warehouse_id' => $data['warehouse_id'],
                'document_type' => StockMovement::DOC_ADJUSTMENT,
                'document_id' => (string) \Illuminate\Support\Str::uuid(),
                'movement_type' => $movementType,
                'quantity' => $absQuantity,
                'unit_cost' => $data['unit_cost'] ?? $product->tax_percentage,
                'lot_number' => $data['lot_number'] ?? null,
                'expiry_date' => $data['expiry_date'] ?? null,
            ]);
        });
    }
}