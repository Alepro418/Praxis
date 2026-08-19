<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Models\Concerns\{HasAudit, BelongsToCompany};

class Supplier extends Model
{
    use HasFactory, HasUuids, SoftDeletes, HasAudit, BelongsToCompany;

    protected $fillable = [
        'company_id',
        'rif',
        'business_name',
        'contact_name',
        'phone',
        'email',
        'address',
        'payment_terms_days',
        'withholding_islr_rate',
        'withholding_iva_rate',
        'is_active',
        'portal_enabled',
        'portal_username',
    ];

    protected $casts = [
        'payment_terms_days' => 'integer',
        'withholding_islr_rate' => 'decimal:2',
        'withholding_iva_rate' => 'decimal:2',
        'is_active' => 'boolean',
        'portal_enabled' => 'boolean',
    ];

    public function purchaseOrders()
    {
        return $this->hasMany(PurchaseOrder::class);
    }
}