<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('suppliers', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->cascadeOnDelete();
            $table->string('rif', 15);
            $table->string('business_name', 200);
            $table->string('contact_name', 100)->nullable();
            $table->string('phone', 20)->nullable();
            $table->string('email', 150)->nullable();
            $table->text('address')->nullable();
            $table->integer('payment_terms_days')->default(30);
            $table->decimal('withholding_islr_rate', 5, 2)->nullable();
            $table->decimal('withholding_iva_rate', 5, 2)->nullable();
            $table->boolean('is_active')->default(true);
            $table->boolean('portal_enabled')->default(false);
            $table->string('portal_username', 100)->nullable()->unique();

            $table->uuid('created_by')->nullable();
            $table->uuid('updated_by')->nullable();
            $table->timestamps();
            $table->timestamp('deleted_at')->nullable();

            $table->unique(['company_id', 'rif']);
            $table->index(['company_id', 'business_name']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('suppliers');
    }
};