import { Head, Link } from '@inertiajs/react';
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
    client: Client;
}

interface Props {
    vehicles: Vehicle[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Veículos', href: '/vehicles' },
];

export default function Index({ vehicles }: Props) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Veículos" />
            <div className="flex flex-col gap-4">
                <Link href="/vehicles/create" className="btn btn-primary">
                    Novo Veículo
                </Link>

                <table className="table-auto w-full border">
                    <thead>
                        <tr>
                            <th>Modelo</th>
                            <th>Placa</th>
                            <th>Cor</th>
                            <th>Cliente</th>
                            <th>Ações</th>
                        </tr>
                    </thead>
                    <tbody>
                        {vehicles.map((vehicle) => (
                            <tr key={vehicle.id}>
                                <td>{vehicle.model}</td>
                                <td>{vehicle.plate}</td>
                                <td>{vehicle.color}</td>
                                <td>{vehicle.client.name}</td>
                                <td className="flex gap-2">
                                    <Link
                                        href={`/vehicles/${vehicle.id}/edit`}
                                        className="btn btn-sm btn-secondary"
                                    >
                                        Editar
                                    </Link>
                                    <form
                                        action={`/vehicles/${vehicle.id}`}
                                        method="POST"
                                    >
                                        <input
                                            type="hidden"
                                            name="_method"
                                            value="DELETE"
                                        />
                                        <button
                                            type="submit"
                                            className="btn btn-sm btn-error"
                                        >
                                            Excluir
                                        </button>
                                    </form>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </AppLayout>
    );
}
