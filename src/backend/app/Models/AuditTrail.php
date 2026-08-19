<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Models\Concerns\HasAudit;

class AuditTrail extends Model
{
    use HasFactory, HasUuids, HasAudit;

    public $timestamps = false;

    protected $table = 'audit_trail';

    protected $fillable = [
        'company_id',
        'user_id',
        'ip_address',
        'user_agent',
        'action',
        'table_name',
        'record_id',
        'old_data',
        'new_data',
        'created_at',
    ];

    protected $casts = [
        'old_data' => 'array',
        'new_data' => 'array',
        'created_at' => 'datetime',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}