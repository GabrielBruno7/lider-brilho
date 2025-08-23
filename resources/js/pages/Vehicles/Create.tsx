import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';

interface Client {
    id: string;
    name: string;
}

interface Props {
    clients: Client[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Veículos', href: '/vehicles' },
    { title: 'Novo Veículo', href: '/vehicles/create' },
];

export default function Create({ clients }: Props) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Novo Veículo" />

            <form action="/vehicles" method="POST" className="flex flex-col gap-4 max-w-lg">
                <div>
                    <label>Modelo</label>
                    <input
                        type="text"
                        name="model"
                        className="input input-bordered w-full"
                    />
                </div>

                <div>
                    <label>Placa</label>
                    <input
                        type="text"
                        name="plate"
                        className="input input-bordered w-full"
                    />
                </div>

                <div>
                    <label>Cor</label>
                    <input
                        type="text"
                        name="color"
                        className="input input-bordered w-full"
                    />
                </div>

                <div>
                    <label>Cliente</label>
                    <select name="client_id" className="select select-bordered w-full">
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
