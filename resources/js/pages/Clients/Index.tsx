import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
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
                                    <form action={`/clients/${client.id}`} method="POST">
                                        <input type="hidden" name="_method" value="DELETE" />
                                        <Button type="submit" variant="destructive" size="sm">
                                            Excluir
                                        </Button>
                                    </form>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </AppLayout>
    );
}
