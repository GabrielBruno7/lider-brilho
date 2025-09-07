import { Head, Link } from '@inertiajs/react'
import AppLayout from '@/layouts/app-layout'
import { type BreadcrumbItem } from '@/types'
import { useForm } from '@inertiajs/react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Plus, Eye, Pencil, Trash2, RotateCcw } from 'lucide-react'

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

function ActionButton({
  icon: Icon,
  children,
  ...props
}: React.ComponentProps<typeof Button> & { icon: any }) {
  return (
    <Button
      {...props}
      size="sm"
      className={`min-w-[110px] justify-center gap-2 ${props.className ?? ""}`}
    >
      <Icon className="w-4 h-4" />
      {children}
    </Button>
  )
}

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
      <div className="flex flex-col gap-6 ml-10 mr-10 mt-8">

        <div className="flex justify-between items-center mb-4">
          <h1 className="text-xl font-bold">Clientes</h1>
          <Link href={route('clients.create')}>
            <Button>
              <Plus/>Cliente
            </Button>
          </Link>
        </div>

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
                    <span className="text-green-600 font-medium">Ativo</span>
                  ) : (
                    <span className="text-red-600 font-medium">Inativo</span>
                  )}
                </TableCell>
                <TableCell>
                  <div className="flex gap-2 justify-end">
                    <Link href={`/clients/${client.id}`}>
                      <ActionButton icon={Eye} variant="secondary">Visualizar</ActionButton>
                    </Link>
                    <Link href={`/clients/${client.id}/edit`}>
                      <ActionButton icon={Pencil} variant="secondary">Editar</ActionButton>
                    </Link>
                    <ActionButton
                      icon={client.status === "active" ? Trash2 : RotateCcw}
                      variant="destructive"
                      disabled={processing}
                      onClick={() => handleDelete(client.id, client.status)}
                    >
                      {client.status === "active" ? "Desativar" : "Ativar"}
                    </ActionButton>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </AppLayout>
  )
}
