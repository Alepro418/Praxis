<?php

use Illuminate\Support\Facades\Artisan;

Artisan::command('app:demo', function () {
    $this->info('Praxis ERP/CRM ready.');
})->purpose('Comando de demostración de Praxis');