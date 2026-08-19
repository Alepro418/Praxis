<?php

namespace App\Models\Concerns;

use Illuminate\Support\Facades\Auth;

trait HasAudit
{
    /**
     * Rellena automáticamente created_by / updated_by con el usuario autenticado.
     */
    protected static function bootHasAudit(): void
    {
        static::creating(function ($model) {
            if (Auth::check()) {
                $model->created_by = $model->created_by ?? Auth::id();
                $model->updated_by = $model->updated_by ?? Auth::id();
            }
        });

        static::updating(function ($model) {
            if (Auth::check()) {
                $model->updated_by = Auth::id();
            }
        });
    }
}