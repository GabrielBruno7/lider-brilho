<?php

namespace App\Http\Controllers;

use App\Models\Client;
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
        $data = $request->validate([
            'name' => 'required|string|max:55',
            'document' => 'nullable|string|max:14',
            'phone' => 'required|string|max:11',
            'status' => 'required|in:active,inactive',
        ]);

        Client::create($data);

        return redirect()->route('clients.index');
    }

    public function edit(Client $client)
    {
        return Inertia::render('Clients/Edit', [
            'client' => $client
        ]);
    }

    public function update(Request $request, Client $client)
    {
        $data = $request->validate([
            'name' => 'required|string|max:55',
            'document' => 'nullable|string|max:14',
            'phone' => 'required|string|max:11',
            'status' => 'required|in:active,inactive',
        ]);

        $client->update($data);

        return redirect()->route('clients.index');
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

    public function show(Client $client)
    {
        $client->load('vehicles');

        return Inertia::render('Clients/Show', [
            'client' => $client
        ]);
    }
}
