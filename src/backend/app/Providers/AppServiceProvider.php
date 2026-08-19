<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->registerRepositories();
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $audited = [
            \App\Models\Company::class,
            \App\Models\Branch::class,
            \App\Models\Product::class,
            \App\Models\Category::class,
            \App\Models\Brand::class,
            \App\Models\Warehouse::class,
            \App\Models\Supplier::class,
            \App\Models\PurchaseOrder::class,
        ];

        foreach ($audited as $model) {
            $model::observe(\App\Observers\AuditObserver::class);
        }
    }

    /**
     * Bind repository interfaces to their Eloquent implementations.
     */
    private function registerRepositories(): void
    {
        $bindings = [
            \App\Repositories\Contracts\ProductRepositoryInterface::class => \App\Repositories\Eloquent\ProductRepository::class,
            \App\Repositories\Contracts\CategoryRepositoryInterface::class => \App\Repositories\Eloquent\CategoryRepository::class,
            \App\Repositories\Contracts\BrandRepositoryInterface::class => \App\Repositories\Eloquent\BrandRepository::class,
            \App\Repositories\Contracts\WarehouseRepositoryInterface::class => \App\Repositories\Eloquent\WarehouseRepository::class,
            \App\Repositories\Contracts\SupplierRepositoryInterface::class => \App\Repositories\Eloquent\SupplierRepository::class,
            \App\Repositories\Contracts\PurchaseOrderRepositoryInterface::class => \App\Repositories\Eloquent\PurchaseOrderRepository::class,
            \App\Repositories\Contracts\StockMovementRepositoryInterface::class => \App\Repositories\Eloquent\StockMovementRepository::class,
            \App\Repositories\Contracts\BranchRepositoryInterface::class => \App\Repositories\Eloquent\BranchRepository::class,
        ];

        foreach ($bindings as $interface => $implementation) {
            $this->app->bind($interface, $implementation);
        }
    }
}