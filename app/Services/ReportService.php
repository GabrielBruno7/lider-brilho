<?php

namespace App\Services;

use App\Models\Order;
use Carbon\Carbon;

class ReportService
{
    public function generateOrdersReport(?string $start, ?string $end): array
    {
        $start = $start ? Carbon::parse($start)->startOfDay() : Carbon::now()->subWeek()->startOfDay();
        $end   = $end   ? Carbon::parse($end)->endOfDay()   : Carbon::now()->endOfDay();

        $orders = Order::query()
            ->with('client')
            ->whereBetween('created_at', [$start, $end])
            ->where('paid', 1)
            ->get()
        ;

        return [
            'total_orders' => $orders->count(),
            'total_value'  => $orders->sum('total'),
            'orders'       => $orders->map(fn ($o) => [
                'id'     => $o->id,
                'client' => $o->client->name,
                'value'  => $o->total,
                'date'   => $o->created_at->toDateString(),
            ])->toArray(),
        ];
    }
}
