<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return response()->json([
        'success' => true,
        'data' => [
            'name' => 'Praxis ERP/CRM API',
            'version' => 'v1',
            'status' => 'running',
        ],
    ]);
});