<?php

namespace Database\Seeders;

use App\Models\Branch;
use App\Models\Company;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DemoCompanySeeder extends Seeder
{
    public function run(): void
    {
        $company = Company::create([
            'legal_name' => 'Praxis Demostración, C.A.',
            'trade_name' => 'Praxis Demo',
            'rif' => 'J-12345678-9',
            'tax_regime' => 'General',
            'address' => 'Av. Principal, Caracas, Distrito Capital',
            'phone' => '+58 212 555 0000',
            'email' => 'demo@praxis-erp.com',
            'is_active' => true,
        ]);

        $branch = Branch::create([
            'company_id' => $company->id,
            'name' => 'Principal',
            'address' => 'Av. Principal, Caracas, Distrito Capital',
            'phone' => '+58 212 555 0000',
        ]);

        $admin = User::create([
            'company_id' => $company->id,
            'branch_id' => $branch->id,
            'name' => 'Administrador',
            'email' => 'admin@praxis.com',
            'password' => Hash::make('password'),
            'is_active' => true,
        ]);

        $admin->assignRole('Admin');
    }
}