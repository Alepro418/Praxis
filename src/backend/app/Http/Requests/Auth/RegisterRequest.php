<?php

namespace App\Http\Requests\Auth;

use Illuminate\Foundation\Http\FormRequest;

class RegisterRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'company.legal_name' => ['required', 'string', 'max:200'],
            'company.trade_name' => ['nullable', 'string', 'max:200'],
            'company.rif' => ['required', 'string', 'max:15', 'unique:companies,rif'],
            'company.tax_regime' => ['required', 'string', 'max:50'],
            'company.address' => ['required', 'string'],
            'company.phone' => ['nullable', 'string', 'max:20'],
            'company.email' => ['nullable', 'email', 'max:150'],

            'user.name' => ['required', 'string', 'max:100'],
            'user.email' => ['required', 'email', 'max:150', 'unique:users,email'],
            'user.password' => ['required', 'string', 'min:8', 'confirmed'],
        ];
    }
}