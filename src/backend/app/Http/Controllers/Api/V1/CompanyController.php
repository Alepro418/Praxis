<?php

namespace App\Http\Controllers\Api\V1;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CompanyController extends Controller
{
    public function current(Request $request): JsonResponse
    {
        $company = $request->user()->company;

        return $this->success([
            'id' => $company->id,
            'legal_name' => $company->legal_name,
            'trade_name' => $company->trade_name,
            'rif' => $company->rif,
            'tax_regime' => $company->tax_regime,
            'address' => $company->address,
            'phone' => $company->phone,
            'email' => $company->email,
            'website' => $company->website,
            'seniat_control_number' => $company->seniat_control_number,
            'logo_url' => $company->logo_url,
        ]);
    }
}