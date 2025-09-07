<?php

namespace App\Http\Controllers;

use App\Models\Client;
use App\Models\Service;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ServiceController extends Controller
{
    public function index(Request $request)
    {
        $query = Service::query();

        // Aplicar filtros
        if ($request->filled('name')) {
            $query->where('name', 'like', '%' . $request->name . '%');
        }

        $services = $query->paginate(10)->withQueryString();

        return Inertia::render('Services/Index', [
            'services' => $services,
            'filters' => $request->only(['name'])
        ]);
    }

    public function create()
    {
        return Inertia::render('Services/Create');
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:55',
            'description' => 'nullable|string',
            'price' => 'required|numeric|min:0|max:999999.99',
        ]);

        Service::create($data);

        return redirect()->route('services.index')->with('success', 'Serviço criado com sucesso!');
    }

    public function edit(Service $service)
    {
        return Inertia::render('Services/Edit', [
            'service' => $service
        ]);
    }

    public function update(Request $request, Service $service)
    {
        $data = $request->validate([
            'name' => 'required|string|max:55',
            'description' => 'nullable|string',
            'price' => 'required|numeric|min:0|max:999999.99',
        ]);

        $service->update($data);

        return redirect()->route('services.index');
    }

    public function destroy(Service $service)
    {
        $service->delete();
        return redirect()->route('services.index');
    }

    public function show(Client $client)
    {
        $client->load('vehicles');

        return Inertia::render('Clients/Show', [
            'client' => $client
        ]);
    }
}
