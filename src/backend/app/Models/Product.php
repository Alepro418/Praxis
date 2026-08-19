<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Models\Concerns\{HasAudit, BelongsToCompany};

class Product extends Model
{
    use HasFactory, HasUuids, SoftDeletes, HasAudit, BelongsToCompany;

    protected $fillable = [
        'company_id',
        'category_id',
        'brand_id',
        'code',
        'name',
        'description',
        'unit_type',
        'is_service',
        'weight',
        'volume',
        'tax_percentage',
        'min_stock',
        'max_stock',
        'is_active',
    ];

    protected $casts = [
        'is_service' => 'boolean',
        'is_active' => 'boolean',
        'weight' => 'decimal:2',
        'volume' => 'decimal:2',
        'tax_percentage' => 'decimal:2',
    ];

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function brand()
    {
        return $this->belongsTo(Brand::class);
    }

    public function stockMovements()
    {
        return $this->hasMany(StockMovement::class);
    }

    /**
     * Stock disponible en un almacén concreto (o total si no se pasa warehouse_id).
     */
    public function currentStock(?string $warehouseId = null): int
    {
        $query = $this->stockMovements();

        if ($warehouseId) {
            $query->where('warehouse_id', $warehouseId);
        }

        return $query
            ->selectRaw('SUM(CASE WHEN movement_type = ? THEN quantity ELSE -quantity END) as stock', ['IN'])
            ->value('stock') ?? 0;
    }
}