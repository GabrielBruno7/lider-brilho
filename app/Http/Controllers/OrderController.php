<?php

namespace App\Http\Controllers;

use App\Models\Client;
use App\Models\Order;
use App\Models\Service;
use Illuminate\Support\Str;
use App\Models\Vehicle;
use Illuminate\Http\Request;
use Inertia\Inertia;

class OrderController extends Controller
{
    public function index(Request $request)
    {
        $orders = Order::with(['client', 'vehicle'])
            ->when($request->client_name, function($query, $clientName) {
                $query->whereHas('client', fn($q) => $q->where('name', 'like', "%{$clientName}%"));
            })
            ->when($request->vehicle_plate, function($query, $plate) {
                $query->whereHas('vehicle', fn($q) => $q->where('plate', 'like', "%{$plate}%"));
            })
            ->when($request->status, function($query, $status) {
                $query->where('status', $status);
            })
            ->orderBy('created_at', 'desc')
            ->paginate(10) // ⬅️ aqui entra a paginação
            ->withQueryString(); // ⬅️ mantém os filtros nos links de paginação

        return Inertia::render('Orders/Index', [
            'orders' => $orders,
            'filters' => $request->only(['client_name', 'vehicle_plate', 'status']),
        ]);
    }

    public function create()
    {
        $vehicles = Vehicle::all();
        $services = Service::all();

        return Inertia::render('Orders/Create', [
            'vehicles' => $vehicles,
            'services' => $services,
        ]);
    }

    public function store(Request $request)
    {
        try {
            $data = $request->validate([
                'vehicle_id' => 'required|string|max:55',
                'services'   => 'required|array',
                'services.*.service.id' => 'required|string|exists:services,id',
                'services.*.quantity'   => 'required|integer|min:1',
                'total' => 'required|numeric|min:0',
            ]);

            $vehicle = Vehicle::findOrFail($data['vehicle_id']);
            $clientId = $vehicle->client_id;

            $existingOrder = Order::where('vehicle_id', $data['vehicle_id'])
                ->whereIn('status', ['pending', 'in_progress'])
                ->first()
            ;

            if ($existingOrder) {
                return redirect()
                    ->back()
                    ->withErrors(['vehicle_id' => 'Já existe uma ordem de serviço em aberto para este veículo.'])
                    ->withInput()
                ;
            }

            Order::create([
                'id' => (string) Str::uuid(),
                'vehicle_id' => $data['vehicle_id'],
                'status' => 'pending',
                'total' => $data['total'],
                'client_id' => $clientId,
            ]);

            return redirect()->route('orders.index')
                ->with('success', 'Ordem criada com sucesso!');
        } catch (\Throwable $e) {
            return redirect()
                ->back()
                ->withErrors(['general' => 'Erro ao criar ordem, tente novamente.'])
                ->withInput();
        }
    }

    public function edit(Order $order)
    {
        $client = Client::findOrFail($order->client_id);
        $vehicle = Vehicle::findOrFail($order->vehicle_id);

        return Inertia::render('Orders/Edit', [
            'order' => $order,
            'client' => $client,
            'vehicle' => $vehicle,
        ]);
    }

    public function update(Request $request, Order $order)
    {
        $data = $request->validate([
            'status' => 'required|in:pending,in_progress,completed,canceled',
        ]);

        if (in_array($order->status, ['completed', 'canceled'])) {
            return redirect()
                ->back()
                ->withErrors(['status' => 'Não é possivel atualizar a ordem de serviço que está cancelada ou concluída'])
                ->withInput()
            ;
        }

        $order->update($data);

        return redirect()->route('orders.index');
    }

    public function destroy(Client $client)
    {
        match ($client->status) {
            Client::STATUS_INACTIVE => $client->status = Client::STATUS_ACTIVE,
            Client::STATUS_ACTIVE => $client->status = Client::STATUS_INACTIVE
        };

        $client->save();

        return redirect()->route('clients.index');
    }

    public function show(string $id)
    {
        $order = Order::find($id);
        $vehicle = Vehicle::find($order->vehicle_id);

        return Inertia::render('Services/Show', [
            'service' => $order,
            'vehicle' => $vehicle,
        ]);
    }
}
