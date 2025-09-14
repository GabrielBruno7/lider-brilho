<?php

namespace App\Http\Controllers;

use App\Models\Client;
use App\Models\Service;
use App\Services\ErrorLogService;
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
        try {
            $data = $request->validate([
                'name' => 'required|string|max:55',
                'description' => 'nullable|string',
                'price' => 'required|numeric|min:0|max:999999.99',
            ]);

            Service::create($data);

            return redirect()->route('services.index')->with('success', 'Serviço criado com sucesso!');
        } catch (\Throwable $e) {
            ErrorLogService::log($e, $request, 'error', [
                'action' => 'store_service',
                'input_data' => $request->only(['name', 'description', 'price'])
            ]);
            
            return redirect()->route('services.index')->with('error', 'Houve um problema ao criar o serviço.');
        }
    }

    public function edit(Service $service)
    {
        return Inertia::render('Services/Edit', [
            'service' => $service
        ]);
    }

    public function update(Request $request, Service $service)
    {
        try {
            $data = $request->validate([
                'name' => 'required|string|max:55',
                'description' => 'nullable|string',
                'price' => 'required|numeric|min:0|max:999999.99',
            ]);

            $service->update($data);

            return redirect()->route('services.index')->with('success', 'Serviço atualizado com sucesso!');
        } catch (\Throwable $e) {
            ErrorLogService::log($e, $request, 'error', [
                'action' => 'update_service',
                'service_id' => $service->id,
                'input_data' => $request->only(['name', 'description', 'price'])
            ]);
            
            return redirect()->route('services.index')->with('error', 'Houve um problema ao atualizar o serviço.');
        }
    }

    public function destroy(Service $service)
    {
        try {
            $service->delete();
            return redirect()->route('services.index')->with('success', 'Serviço excluído com sucesso!');
        } catch (\Throwable $e) {
            ErrorLogService::log($e, request(), 'error', [
                'action' => 'destroy_service',
                'service_id' => $service->id,
                'service_name' => $service->name
            ]);
            
            return redirect()->route('services.index')->with('error', 'Houve um problema ao excluir o serviço.');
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
