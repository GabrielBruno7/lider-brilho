<?php

namespace App\Http\Controllers;

use App\Models\Vehicle;
use App\Models\Client;
use App\Models\Order;
use Illuminate\Http\Request;
use Inertia\Inertia;

class VehicleController extends Controller
{
    public function index()
    {
        $vehicles = Vehicle::with('client')
            ->orderBy('created_at', 'desc')
            ->get()
        ;

        return Inertia::render('Vehicles/Index', [
            'vehicles' => $vehicles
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
        $data = $request->validate([
            'client_id' => 'required|exists:clients,id',
            'model' => 'required|string|max:25',
            'plate' => 'required|string|max:7',
            'color' => 'required|string|max:10',
        ]);

        Vehicle::create($data);

        return redirect()->route('vehicles.index');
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
        $data = $request->validate([
            'client_id' => 'required|exists:clients,id',
            'model' => 'required|string|max:25',
            'plate' => 'required|string|max:7',
            'color' => 'required|string|max:10',
        ]);

        $vehicle->update($data);

        return redirect()->route('vehicles.index');
    }

    public function destroy(Vehicle $vehicle)
    {
        $vehicle->delete();
        return redirect()->route('vehicles.index');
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
