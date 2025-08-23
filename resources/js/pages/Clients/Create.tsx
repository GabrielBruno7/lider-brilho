import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';

interface Client {
    id: string;
    name: string;
    document?: string;
    phone: string;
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
            <div className="flex flex-col gap-4">
                <Link href="/clients/create" className="btn btn-primary">
                    Novo Cliente
                </Link>

                <table className="table-auto w-full border">
                    <thead>
                        <tr>
                            <th>Nome</th>
                            <th>Documento</th>
                            <th>Telefone</th>
                            <th>Status</th>
                            <th>Ações</th>
                        </tr>
                    </thead>
                    <tbody>
                        {clients.map((client) => (
                            <tr key={client.id}>
                                <td>{client.name}</td>
                                <td>{client.document}</td>
                                <td>{client.phone}</td>
                                <td>{client.status}</td>
                                <td className="flex gap-2">
                                    <Link
                                        href={`/clients/${client.id}/edit`}
                                        className="btn btn-sm btn-secondary"
                                    >
                                        Editar
                                    </Link>
                                    <form
                                        action={`/clients/${client.id}`}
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
