<?php

use App\Http\Controllers\ClientController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\ServiceController;
use App\Http\Controllers\VehicleController;
use App\Http\Controllers\ReportController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return redirect()->route('login');
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', function () {
        return Inertia::render('dashboard');
    })->name('dashboard');
});

Route::resource('clients', ClientController::class);
Route::resource('vehicles', VehicleController::class);
Route::resource('services', ServiceController::class);
Route::resource('orders', OrderController::class);

Route::get('/dashboard/report', [ReportController::class, 'dashboard'])->name('dashboard.report');


require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
