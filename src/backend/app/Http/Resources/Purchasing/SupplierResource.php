<?php

namespace App\Http\Resources\Purchasing;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class SupplierResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'rif' => $this->rif,
            'business_name' => $this->business_name,
            'contact_name' => $this->contact_name,
            'phone' => $this->phone,
            'email' => $this->email,
            'address' => $this->address,
            'payment_terms_days' => $this->payment_terms_days,
            'withholding_islr_rate' => $this->withholding_islr_rate,
            'withholding_iva_rate' => $this->withholding_iva_rate,
            'is_active' => $this->is_active,
            'portal_enabled' => $this->portal_enabled,
            'portal_username' => $this->portal_username,
            'created_at' => $this->created_at?->toISOString(),
        ];
    }
}