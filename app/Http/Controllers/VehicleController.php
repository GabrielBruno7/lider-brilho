<?php

namespace App\Http\Controllers;

use App\Models\Vehicle;
use App\Models\Client;
use App\Models\Order;
use App\Services\ErrorLogService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class VehicleController extends Controller
{
    public function index(Request $request)
    {
        $query = Vehicle::with('client');

        // Aplicar filtros
        if ($request->filled('model')) {
            $query->where('model', 'like', '%' . $request->model . '%');
        }

        if ($request->filled('plate')) {
            $query->where('plate', 'like', '%' . $request->plate . '%');
        }

        if ($request->filled('client_name')) {
            $query->whereHas('client', function($q) use ($request) {
                $q->where('name', 'like', '%' . $request->client_name . '%');
            });
        }

        $vehicles = $query->orderBy('created_at', 'desc')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Vehicles/Index', [
            'vehicles' => $vehicles,
            'filters' => $request->only(['model', 'plate', 'client_name'])
        ]);
    }

    public function create()
    {
        $clients = Client::all();

        return Inertia::render('Vehicles/Create', [
            'clients' => $clients
        ]);
    }

    public function store(Request $request)
    {
        try {
            $data = $request->validate([
                'client_id' => 'required|exists:clients,id',
                'model' => 'required|string|max:25',
                'plate' => 'required|string|max:7',
                'color' => 'required|string|max:10',
            ]);

            Vehicle::create($data);

            return redirect()->route('vehicles.index')->with('success', 'Veículo criado com sucesso!');
        } catch (\Throwable $e) {
            ErrorLogService::log($e, $request, 'error', [
                'action' => 'store_vehicle',
                'input_data' => $request->only(['client_id', 'model', 'plate', 'color'])
            ]);
            
            return redirect()->route('vehicles.index')->with('error', 'Houve um problema ao criar o veículo.');
        }
    }

    public function edit(Vehicle $vehicle)
    {
        $clients = Client::all();
        return Inertia::render('Vehicles/Edit', [
            'vehicle' => $vehicle,
            'clients' => $clients
        ]);
    }

    public function update(Request $request, Vehicle $vehicle)
    {
        try {
            $data = $request->validate([
                'client_id' => 'required|exists:clients,id',
                'model' => 'required|string|max:25',
                'plate' => 'required|string|max:7',
                'color' => 'required|string|max:10',
            ]);

            $vehicle->update($data);

            return redirect()->route('vehicles.index')->with('success', 'Veículo atualizado com sucesso!');
        } catch (\Throwable $e) {
            ErrorLogService::log($e, $request, 'error', [
                'action' => 'update_vehicle',
                'vehicle_id' => $vehicle->id,
                'input_data' => $request->only(['client_id', 'model', 'plate', 'color'])
            ]);
            
            return redirect()->route('vehicles.index')->with('error', 'Houve um problema ao atualizar o veículo.');
        }
    }

    public function destroy(Vehicle $vehicle)
    {
        try {
            $vehicle->delete();
            return redirect()->route('vehicles.index')->with('success', 'Veículo excluído com sucesso!');
        } catch (\Throwable $e) {
            ErrorLogService::log($e, request(), 'error', [
                'action' => 'destroy_vehicle',
                'vehicle_id' => $vehicle->id,
                'vehicle_plate' => $vehicle->plate
            ]);
            
            return redirect()->route('vehicles.index')->with('error', 'Houve um problema ao excluir o veículo.');
        }
    }

    public function show(Vehicle $vehicle)
    {
        $orders = $vehicle->orders()->get();

        return Inertia::render('Vehicles/Show', [
            'vehicle' => $vehicle,
            'orders' => $orders,
        ]);
    }
}
