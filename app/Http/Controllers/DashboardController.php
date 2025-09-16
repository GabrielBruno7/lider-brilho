<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Services\ErrorLogService;
use Inertia\Inertia;
use Carbon\Carbon;

class DashboardController extends Controller
{
    public function index()
    {
        try {
            $today = Carbon::today();

            $ordersToday = Order::whereDate('created_at', $today)->count();

            $ordersInProgress = Order::where('status', 'in_progress')->count();

            $ordersFinished = Order::where('status', 'completed')
                ->whereDate('updated_at', $today)
                ->count();

            $revenueWeek = Order::where('status', 'completed')
                ->whereBetween('updated_at', [
                    Carbon::now()->startOfWeek(),
                    Carbon::now()->endOfWeek()
                ])
                ->sum('total');

            $latestOrders = Order::with(['client', 'vehicle'])
                ->whereDate('created_at', Carbon::today())
                ->latest()
                ->take(5)
                ->get()
                ->map(fn ($order) => [
                    'id' => $order->id,
                    'short_id' => $order->short_id,
                    'status' => $order->status_formatted,
                    'client' => $order->client?->name,
                    'vehicle' => $order->vehicle?->model . ' - ' . $order->vehicle?->plate_formatted,
                    'total' => $order->total,
                    'paid' => $order->is_paid_formatted,
                ])
            ;

            return Inertia::render('dashboard', [
                'ordersToday' => $ordersToday,
                'ordersInProgress' => $ordersInProgress,
                'ordersFinished' => $ordersFinished,
                'revenueWeek' => $revenueWeek,
                'latestOrders' => $latestOrders,
            ]);
        } catch (\Throwable $e) {
            ErrorLogService::log($e, request(), 'error', [
                'action' => 'dashboard_index'
            ]);
            
            return Inertia::render('dashboard', [
                'ordersToday' => 0,
                'ordersInProgress' => 0,
                'ordersFinished' => 0,
                'revenueWeek' => 0,
                'latestOrders' => [],
                'error' => 'Erro ao carregar dados do dashboard.'
            ]);
        }
    }
}
