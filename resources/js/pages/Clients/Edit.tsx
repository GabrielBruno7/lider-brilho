import { Head } from '@inertiajs/react';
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
    client: Client;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Clientes', href: '/clients' },
    { title: 'Editar Cliente', href: '#' },
];

export default function Edit({ client }: Props) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Editar Cliente" />

            <form
                action={`/clients/${client.id}`}
                method="POST"
                className="flex flex-col gap-4 max-w-lg"
            >
                <input type="hidden" name="_method" value="PUT" />

                <div>
                    <label>Nome</label>
                    <input
                        type="text"
                        name="name"
                        defaultValue={client.name}
                        className="input input-bordered w-full"
                    />
                </div>

                <div>
                    <label>Documento</label>
                    <input
                        type="text"
                        name="document"
                        defaultValue={client.document || ''}
                        className="input input-bordered w-full"
                    />
                </div>

                <div>
                    <label>Telefone</label>
                    <input
                        type="text"
                        name="phone"
                        defaultValue={client.phone}
                        className="input input-bordered w-full"
                    />
                </div>

                <div>
                    <label>Status</label>
                    <select
                        name="status"
                        defaultValue={client.status}
                        className="select select-bordered w-full"
                    >
                        <option value="active">Ativo</option>
                        <option value="inactive">Inativo</option>
                    </select>
                </div>

                <button type="submit" className="btn btn-primary">
                    Salvar
                </button>
            </form>
        </AppLayout>
    );
}
