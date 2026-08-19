<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Models\Concerns\{HasAudit, BelongsToCompany};

class StockMovement extends Model
{
    use HasFactory, HasUuids, SoftDeletes, HasAudit, BelongsToCompany;

    public const DOC_PURCHASE = 'PURCHASE';
    public const DOC_SALE = 'SALE';
    public const DOC_ADJUSTMENT = 'ADJUSTMENT';
    public const DOC_TRANSFER = 'TRANSFER';

    public const MOVEMENT_IN = 'IN';
    public const MOVEMENT_OUT = 'OUT';

    protected $fillable = [
        'company_id',
        'product_id',
        'warehouse_id',
        'document_type',
        'document_id',
        'movement_type',
        'quantity',
        'unit_cost',
        'lot_number',
        'expiry_date',
    ];

    protected $casts = [
        'quantity' => 'integer',
        'unit_cost' => 'decimal:2',
        'expiry_date' => 'date',
    ];

    public function product()
    {
        return $this->belongsTo(Product::class);
    }

    public function warehouse()
    {
        return $this->belongsTo(Warehouse::class);
    }
}