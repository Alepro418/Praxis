<?php

namespace App\Http\Requests\Purchasing;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreSupplierRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $companyId = $this->user()?->company_id;
        $supplier = $this->route('supplier');

        return [
            'rif' => [
                'required',
                'string',
                'max:15',
                Rule::unique('suppliers', 'rif')
                    ->where(fn ($query) => $query->where('company_id', $companyId))
                    ->ignore($supplier),
            ],
            'business_name' => ['required', 'string', 'max:200'],
            'contact_name' => ['nullable', 'string', 'max:100'],
            'phone' => ['nullable', 'string', 'max:20'],
            'email' => ['nullable', 'email', 'max:150'],
            'address' => ['nullable', 'string'],
            'payment_terms_days' => ['nullable', 'integer', 'min:0', 'max:365'],
            'withholding_islr_rate' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'withholding_iva_rate' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'is_active' => ['sometimes', 'boolean'],
            'portal_enabled' => ['sometimes', 'boolean'],
            'portal_username' => ['nullable', 'string', 'max:100'],
        ];
    }
}