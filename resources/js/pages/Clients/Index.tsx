import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { useForm } from '@inertiajs/react';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Plus } from 'lucide-react';

interface Client {
    id: string;
    name: string;
    document?: string;
    phone: string;
    phone_formatted?: string;
    status: 'active' | 'inactive';
}

interface Props {
    clients: Client[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Clientes', href: '/clients' },
];

export default function Index({ clients }: Props) {
    const { delete: destroy, processing } = useForm({});

    function handleDelete(id: string, status: 'active' | 'inactive') {
        const message = status === 'active'
            ? "Tem certeza que deseja desativar este cliente?"
            : "Tem certeza que deseja reativar este cliente?";

        if (!confirm(message)) return;

        destroy(route('clients.destroy', id), {
            onSuccess: () => {
                console.log(
                    status === 'active'
                        ? 'Cliente marcado como inativo com sucesso'
                        : 'Cliente reativado com sucesso'
                );
            }
        });
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Clientes" />
            <div className="flex flex-col gap-4 ml-10 mr-10 mt-8">
                <Link href={route('clients.create')}>
                    <Button>
                        <Plus className="w-5 h-5" />
                        Novo Cliente
                    </Button>
                </Link>

                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Nome</TableHead>
                            <TableHead>Documento</TableHead>
                            <TableHead>Telefone</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Ações</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {clients.map((client) => (
                            <TableRow key={client.id}>
                                <TableCell>{client.name}</TableCell>
                                <TableCell>{client.document ?? "-"}</TableCell>
                                <TableCell>{client.phone_formatted}</TableCell>
                                <TableCell>
                                    {client.status === "active" ? (
                                        <span className="text-green-500 font-medium">Ativo</span>
                                    ) : (
                                        <span className="text-red-500 font-medium">Inativo</span>
                                    )}
                                </TableCell>
                                <TableCell className="text-right flex gap-2 justify-end">
                                    <Link href={`/clients/${client.id}/edit`}>
                                        <Button variant="secondary" size="sm">Editar</Button>
                                    </Link>
                                    <Button
                                        type="button"
                                        variant="destructive"
                                        size="sm"
                                        disabled={processing}
                                        onClick={() => handleDelete(client.id, client.status)}
                                    >
                                        {client.status === "active" ? "Excluir" : "Ativar"}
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
