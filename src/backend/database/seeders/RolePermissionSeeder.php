<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class RolePermissionSeeder extends Seeder
{
    public function run(): void
    {
        app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();

        $permissions = [
            'inventory.view',
            'inventory.create',
            'inventory.update',
            'inventory.delete',
            'inventory.adjust',
            'purchasing.view',
            'purchasing.create',
            'purchasing.update',
            'purchasing.delete',
            'sales.view',
            'sales.create',
            'sales.update',
            'sales.delete',
            'users.view',
            'users.manage',
            'company.view',
            'company.manage',
            'fiscal.view',
            'accounting.view',
        ];

        foreach ($permissions as $permission) {
            Permission::findOrCreate($permission, 'web');
        }

        $roles = [
            'Admin' => $permissions,
            'Gerente' => ['inventory.view', 'inventory.create', 'inventory.update', 'purchasing.view', 'purchasing.create', 'purchasing.update', 'sales.view', 'sales.create', 'sales.update', 'users.view', 'company.view', 'fiscal.view', 'accounting.view'],
            'Almacenista' => ['inventory.view', 'inventory.create', 'inventory.update', 'inventory.adjust', 'purchasing.view'],
            'Vendedor' => ['inventory.view', 'sales.view', 'sales.create', 'sales.update', 'purchasing.view'],
        ];

        foreach ($roles as $role => $rolePermissions) {
            Role::findOrCreate($role, 'web')->syncPermissions($rolePermissions);
        }
    }
}