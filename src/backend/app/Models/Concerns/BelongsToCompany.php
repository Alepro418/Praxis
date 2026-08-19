<?php

namespace App\Models\Concerns;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\Auth;

trait BelongsToCompany
{
    /**
     * Aisla todos los registros por empresa (multitenencia) y autocompleta
     * el company_id al crear.
     */
    protected static function bootBelongsToCompany(): void
    {
        static::addGlobalScope('company', function (Builder $builder) {
            $user = Auth::user();
            if ($user && $user->company_id) {
                $builder->where($builder->qualifyColumn('company_id'), $user->company_id);
            }
        });

        static::creating(function ($model) {
            if (Auth::check()) {
                $model->company_id = $model->company_id ?? Auth::user()->company_id;
            }
        });
    }
}