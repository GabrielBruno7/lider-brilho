<?php

namespace App\Http\Controllers;

use App\Models\Client;
use App\Models\Order;
use App\Models\Service;
use App\Services\ErrorLogService;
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
                $query->whereHas('vehicle', fn($q) => 
                    $q->where('plate', 'like', "%{$plate}%")
                      ->orWhere('model', 'like', "%{$plate}%")
                );
            })
            ->when($request->status, function($query, $status) {
                $query->where('status', $status);
            })
            ->when($request->paid !== null, function($query) use ($request) {
                $query->where('paid', $request->paid === 'true');
            })
            ->orderBy('created_at', 'desc')
            ->paginate(10)
            ->withQueryString()
        ;

        return Inertia::render('Orders/Index', [
            'orders' => $orders,
            'filters' => $request->only(['client_name', 'vehicle_plate', 'status', 'paid']),
        ]);
    }

    public function create()
    {
        $vehicles = Vehicle::with('client')->get();
        $services = Service::all();

        return Inertia::render('Orders/Create', [
            'vehicles' => $vehicles,
            'services' => $services,
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'vehicle_id' => 'required|string|max:55',
            'services'   => 'required|array',
            'services.*.service.id' => 'required|string|exists:services,id',
            'services.*.quantity'   => 'required|integer|min:1',
            'total' => 'required|numeric|min:0',
            'payment_method' => 'required',
        ]);

        try {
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
                'payment_method' => $data['payment_method'],
                'client_id' => $clientId,
            ]);

            return redirect()->route('orders.index')
                ->with('success', 'Ordem criada com sucesso!')
            ;
        } catch (\Throwable $e) {
            ErrorLogService::log($e, $request, 'error', [
                'action' => 'store_order',
                'input_data' => $request->only(['vehicle_id', 'total', 'payment_method'])
            ]);
            
            return redirect()
                ->route('orders.index')
                ->with('error', "Houve um problema ao criar a ordem de serviço.")
            ;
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
            'paid' => 'required|in:0,1',
        ]);

        try {
            $order->update($data);

            return redirect()
                ->route('orders.index')
                ->with('success', 'Ordem atualizada com sucesso!')
            ;
        } catch (\Throwable $e) {
            ErrorLogService::log($e, $request, 'error', [
                'action' => 'update_order',
                'order_id' => $order->id,
                'input_data' => $request->only(['status', 'paid'])
            ]);
            
            return redirect()
                ->route('orders.index')
                ->with('error', "Houve um problema ao atualizar a ordem de serviço")
            ;
        }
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
        $client = Client::find($order->client_id);

        return Inertia::render('Orders/Show', [
            'order' => $order,
            'client' => $client,
            'vehicle' => $vehicle,
        ]);
    }
}
