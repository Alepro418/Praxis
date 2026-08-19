<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Models\Concerns\{HasAudit, BelongsToCompany};

class Branch extends Model
{
    use HasFactory, HasUuids, SoftDeletes, HasAudit, BelongsToCompany;

    protected $fillable = [
        'company_id',
        'name',
        'address',
        'phone',
    ];

    public function company()
    {
        return $this->belongsTo(Company::class);
    }

    public function warehouses()
    {
        return $this->hasMany(Warehouse::class);
    }
}