<?php

namespace App\Observers;

use App\Models\AuditTrail;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;

class AuditObserver
{
    public function created(Model $model): void
    {
        $this->record($model, 'CREATE', null, $model->getAttributes());
    }

    public function updated(Model $model): void
    {
        $this->record($model, 'UPDATE', $model->getOriginal(), $model->getChanges());
    }

    public function deleted(Model $model): void
    {
        $this->record($model, 'DELETE', $model->getAttributes(), null);
    }

    protected function record(Model $model, string $action, ?array $old, ?array $new): void
    {
        if (! $model->company_id) {
            return;
        }

        AuditTrail::create([
            'company_id' => $model->company_id,
            'user_id' => Auth::id(),
            'ip_address' => request()?->ip(),
            'user_agent' => request()?->userAgent(),
            'action' => $action,
            'table_name' => $model->getTable(),
            'record_id' => $model->getKey(),
            'old_data' => $old,
            'new_data' => $new,
            'created_at' => now(),
        ]);
    }
}