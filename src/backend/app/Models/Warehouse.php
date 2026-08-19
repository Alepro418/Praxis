<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Models\Concerns\{HasAudit, BelongsToCompany};

class Warehouse extends Model
{
    use HasFactory, HasUuids, SoftDeletes, HasAudit, BelongsToCompany;

    protected $fillable = [
        'company_id',
        'branch_id',
        'name',
        'address',
    ];

    public function branch()
    {
        return $this->belongsTo(Branch::class);
    }

    public function stockMovements()
    {
        return $this->hasMany(StockMovement::class);
    }
}