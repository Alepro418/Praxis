<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Models\Concerns\HasAudit;

class Company extends Model
{
    use HasFactory, HasUuids, SoftDeletes, HasAudit;

    protected $fillable = [
        'legal_name',
        'trade_name',
        'rif',
        'tax_regime',
        'address',
        'phone',
        'email',
        'website',
        'seniat_control_number',
        'logo_url',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    public function branches()
    {
        return $this->hasMany(Branch::class);
    }

    public function users()
    {
        return $this->hasMany(User::class);
    }
}