<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Services\ReportService;
use Inertia\Inertia;
use Throwable;

class ReportController extends Controller
{
    public function dashboard(Request $request, ReportService $reportService)
    {
        try {
            $data = $reportService->generateOrdersReport(
                $request->input('start_date'),
                $request->input('end_date')
            );

            return Inertia::render('Reports/Orders', [
                'report' => $data,
                'start_date' => $request->input('start_date'),
                'end_date' => $request->input('end_date'),
            ]);
        } catch (\Throwable $e) {
            return redirect()
                ->route('orders.index')
                ->with('error', "Houve um problema ao filtrar dados financeiros")
            ;
        }
    }
}
