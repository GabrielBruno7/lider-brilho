import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';

interface Client {
    id: string;
    name: string;
}

interface Vehicle {
    id: string;
    model: string;
    plate: string;
    color: string;
    client_id: string;
}

interface Props {
    vehicle: Vehicle;
    clients: Client[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Veículos', href: '/vehicles' },
    { title: 'Editar Veículo', href: '#' },
];

export default function Edit({ vehicle, clients }: Props) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Editar Veículo" />

            <form
                action={`/vehicles/${vehicle.id}`}
                method="POST"
                className="flex flex-col gap-4 max-w-lg"
            >
                <input type="hidden" name="_method" value="PUT" />

                <div>
                    <label>Modelo</label>
                    <input
                        type="text"
                        name="model"
                        defaultValue={vehicle.model}
                        className="input input-bordered w-full"
                    />
                </div>

                <div>
                    <label>Placa</label>
                    <input
                        type="text"
                        name="plate"
                        defaultValue={vehicle.plate}
                        className="input input-bordered w-full"
                    />
                </div>

                <div>
                    <label>Cor</label>
                    <input
                        type="text"
                        name="color"
                        defaultValue={vehicle.color}
                        className="input input-bordered w-full"
                    />
                </div>

                <div>
                    <label>Cliente</label>
                    <select
                        name="client_id"
                        defaultValue={vehicle.client_id}
                        className="select select-bordered w-full"
                    >
                        {clients.map((client) => (
                            <option key={client.id} value={client.id}>
                                {client.name}
                            </option>
                        ))}
                    </select>
                </div>

                <button type="submit" className="btn btn-primary">
                    Salvar
                </button>
            </form>
        </AppLayout>
    );
}
