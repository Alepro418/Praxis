<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Models\Concerns\{HasAudit, BelongsToCompany};

class PurchaseOrder extends Model
{
    use HasFactory, HasUuids, SoftDeletes, HasAudit, BelongsToCompany;

    public const STATUS_DRAFT = 'DRAFT';
    public const STATUS_SENT = 'SENT';
    public const STATUS_RECEIVED = 'RECEIVED';
    public const STATUS_CANCELLED = 'CANCELLED';

    public const SUPPLIER_STATUS_PENDING = 'PENDING';
    public const SUPPLIER_STATUS_QUOTED = 'QUOTED';
    public const SUPPLIER_STATUS_CONFIRMED = 'CONFIRMED';
    public const SUPPLIER_STATUS_DESPATCHED = 'DESPATCHED';
    public const SUPPLIER_STATUS_RECEIVED = 'RECEIVED';

    protected $fillable = [
        'company_id',
        'supplier_id',
        'branch_id',
        'warehouse_id',
        'order_date',
        'expected_delivery_date',
        'status',
        'subtotal',
        'discount',
        'tax',
        'total',
        'supplier_quote_id',
        'supplier_status',
        'supplier_confirmed_at',
        'supplier_notes',
    ];

    protected $casts = [
        'order_date' => 'date',
        'expected_delivery_date' => 'date',
        'subtotal' => 'decimal:2',
        'discount' => 'decimal:2',
        'tax' => 'decimal:2',
        'total' => 'decimal:2',
        'supplier_confirmed_at' => 'datetime',
    ];

    public function supplier()
    {
        return $this->belongsTo(Supplier::class);
    }

    public function branch()
    {
        return $this->belongsTo(Branch::class);
    }

    public function warehouse()
    {
        return $this->belongsTo(Warehouse::class);
    }

    public function items()
    {
        return $this->hasMany(PurchaseOrderItem::class);
    }
}