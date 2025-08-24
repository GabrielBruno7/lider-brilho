import { Head, Link, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Plus } from 'lucide-react';

interface Client {
    id: string;
    name: string;
}

interface Vehicle {
    id: string;
    model: string;
    plate: string;
    color: string;
    plate_formatted?: string;
    client: Client;
}

interface Props {
    vehicles: Vehicle[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Veículos', href: '/vehicles' },
];

export default function Index({ vehicles }: Props) {
    const { delete: destroy, processing } = useForm({});

    function handleDelete(id: string) {
        if (!confirm("Tem certeza que deseja excluir este veículo?")) return;

        destroy(route('vehicles.destroy', id), {
            onSuccess: () => {
                console.log('Veículo excluído com sucesso');
            }
        });
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Veículos" />
            <div className="flex flex-col gap-4 ml-10 mr-10 mt-8">
                <Link href={route('vehicles.create')}>
                    <Button>
                        <Plus className="w-5 h-5" />
                        Novo Veículo
                    </Button>
                </Link>

                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Modelo</TableHead>
                            <TableHead>Placa</TableHead>
                            <TableHead>Cor</TableHead>
                            <TableHead>Cliente</TableHead>
                            <TableHead className="text-right">Ações</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {vehicles.map((vehicle) => (
                            <TableRow key={vehicle.id}>
                                <TableCell>{vehicle.model}</TableCell>
                                <TableCell>{vehicle.plate_formatted}</TableCell>
                                <TableCell>{vehicle.color}</TableCell>
                                <TableCell>{vehicle.client.name}</TableCell>
                                <TableCell className="text-right flex gap-2 justify-end">
                                    <Link href={`/vehicles/${vehicle.id}/edit`}>
                                        <Button variant="secondary" size="sm">Editar</Button>
                                    </Link>
                                    <Button
                                        type="button"
                                        variant="destructive"
                                        size="sm"
                                        disabled={processing}
                                        onClick={() => handleDelete(vehicle.id)}
                                    >
                                        Excluir
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </AppLayout>
    );
}
