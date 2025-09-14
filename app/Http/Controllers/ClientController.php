<?php

namespace App\Http\Controllers;

use App\Models\Client;
use App\Services\ErrorLogService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ClientController extends Controller
{
    public function index(Request $request)
    {
        $query = Client::query();

        // Aplicar filtros
        if ($request->filled('name')) {
            $query->where('name', 'like', '%' . $request->name . '%');
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        $clients = $query->paginate(10)->withQueryString();

        return Inertia::render('Clients/Index', [
            'clients' => $clients,
            'filters' => $request->only(['name', 'status'])
        ]);
    }

    public function create()
    {
        return Inertia::render('Clients/Create');
    }

    public function store(Request $request)
    {
        try {
            $data = $request->validate([
                'name' => 'required|string|max:55',
                'document' => 'nullable|string|max:14',
                'phone' => 'required|string|max:11',
                'status' => 'required|in:active,inactive',
            ]);

            Client::create($data);

            return redirect()->route('clients.index')->with('success', 'Cliente criado com sucesso!');
        } catch (\Throwable $e) {
            ErrorLogService::log($e, $request, 'error', [
                'action' => 'store_client',
                'input_data' => $request->only(['name', 'document', 'phone', 'status'])
            ]);
            
            return redirect()->route('clients.index')->with('error', 'Houve um problema ao criar o cliente.');
        }
    }

    public function edit(Client $client)
    {
        return Inertia::render('Clients/Edit', [
            'client' => $client
        ]);
    }

    public function update(Request $request, Client $client)
    {
        try {
            $data = $request->validate([
                'name' => 'required|string|max:55',
                'document' => 'nullable|string|max:14',
                'phone' => 'required|string|max:11',
                'status' => 'required|in:active,inactive',
            ]);

            $client->update($data);

            return redirect()->route('clients.index')->with('success', 'Cliente atualizado com sucesso!');
        } catch (\Throwable $e) {
            ErrorLogService::log($e, $request, 'error', [
                'action' => 'update_client',
                'client_id' => $client->id,
                'input_data' => $request->only(['name', 'document', 'phone', 'status'])
            ]);
            
            return redirect()->route('clients.index')->with('error', 'Houve um problema ao atualizar o cliente.');
        }
    }

    public function destroy(Client $client)
    {
        try {
            match ($client->status) {
                Client::STATUS_INACTIVE => $client->status = Client::STATUS_ACTIVE,
                Client::STATUS_ACTIVE => $client->status = Client::STATUS_INACTIVE
            };

            $client->save();

            return redirect()->route('clients.index')->with('success', 'Status do cliente alterado com sucesso!');
        } catch (\Throwable $e) {
            ErrorLogService::log($e, request(), 'error', [
                'action' => 'destroy_client',
                'client_id' => $client->id,
                'current_status' => $client->status
            ]);
            
            return redirect()->route('clients.index')->with('error', 'Houve um problema ao alterar o status do cliente.');
        }
    }

    public function show(Client $client)
    {
        $client->load('vehicles');

        return Inertia::render('Clients/Show', [
            'client' => $client
        ]);
    }
}
