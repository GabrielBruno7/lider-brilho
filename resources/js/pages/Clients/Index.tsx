import { Head, Link, router } from '@inertiajs/react'
import AppLayout from '@/layouts/app-layout'
import { type BreadcrumbItem } from '@/types'
import { useForm } from '@inertiajs/react'
import { useState, useEffect } from 'react'
import debounce from 'lodash.debounce'
import { RoleGuard } from '@/components/role-guard'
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
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import toast, { Toaster } from 'react-hot-toast'

interface Client {
  id: string;
  name: string;
  document?: string;
  phone: string;
  phone_formatted?: string;
  status: 'active' | 'inactive';
}

interface PaginatedClients {
  data: Client[];
  links: { url: string | null; label: string; active: boolean }[];
  current_page: number;
  last_page: number;
}

interface Props {
  clients: PaginatedClients;
  filters: { name?: string; status?: string; };
  flash?: { success?: string; error?: string };
}

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Clientes', href: '/clients' },
];

export default function Index({ clients, filters: initialFilters, flash }: Props) {
  const [filters, setFilters] = useState({
    name: initialFilters.name || '',
    status: initialFilters.status || 'all'
  });

  useEffect(() => {
    if (flash?.success) toast.success(flash.success);
    if (flash?.error) toast.error(flash.error);
  }, [flash]);

  const applyFilters = debounce((newFilters: typeof filters) => {
    const query = { ...newFilters };
    if (query.status === 'all') query.status = '';
    router.get('/clients', query, { preserveState: true, replace: true });
  }, 500);

  function handleFilterChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement> | any) {
    const newFilters = {
      ...filters,
      [e.target?.name ?? e.name]: e.target?.value ?? e.value
    };
    setFilters(newFilters);
    applyFilters(newFilters);
  }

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
      <Toaster position="top-right" />
      <div className="flex flex-col gap-3 ml-6 mr-6 mt-4">

        <div className="flex justify-between items-center mb-2">
          <h1 className="text-xl font-bold">Clientes</h1>
          <Link href={route('clients.create')}>
            <Button size="sm">
              <Plus className="w-4 h-4"/>Cliente
            </Button>
          </Link>
        </div>

        <Table>
          <TableHeader>
            <TableRow className="h-10">
              <TableHead className="py-2">Nome</TableHead>
              <TableHead className="py-2">Documento</TableHead>
              <TableHead className="py-2">Telefone</TableHead>
              <TableHead className="py-2">Status</TableHead>
              <TableHead className="text-right py-2">Ações</TableHead>
            </TableRow>
            <TableRow className="h-12">
              <TableCell className="py-1">
                <Input
                  name="name"
                  placeholder="Filtrar Nome"
                  value={filters.name}
                  onChange={handleFilterChange}
                  className="h-8"
                />
              </TableCell>
              <TableCell className="py-1">
              </TableCell>
              <TableCell className="py-1">
              </TableCell>
              <TableCell className="py-1">
                <Select
                  value={filters.status}
                  onValueChange={(value) =>
                    handleFilterChange({ name: 'status', value })
                  }
                >
                  <SelectTrigger className="w-full h-8">
                    <SelectValue placeholder="Todos" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos</SelectItem>
                    <SelectItem value="active">Ativo</SelectItem>
                    <SelectItem value="inactive">Inativo</SelectItem>
                  </SelectContent>
                </Select>
              </TableCell>
              <TableCell className="py-1">
              </TableCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {clients.data.map((client) => (
              <TableRow key={client.id} className="h-12">
                <TableCell className="py-2">{client.name}</TableCell>
                <TableCell className="py-2">{client.document ?? "-"}</TableCell>
                <TableCell className="py-2">{client.phone_formatted}</TableCell>
                <TableCell className="py-2">
                  {client.status === "active" ? (
                    <span className="text-green-600 font-medium">Ativo</span>
                  ) : (
                    <span className="text-red-600 font-medium">Inativo</span>
                  )}
                </TableCell>
                <TableCell className="py-2">
                  <div className="flex gap-1 justify-end">
                    <Link href={`/clients/${client.id}`}>
                      <Button size="sm" variant="secondary"><Eye className="w-4 h-4 mr-1"/>Ver</Button>
                    </Link>
                    <Link href={`/clients/${client.id}/edit`}>
                      <Button size="sm" variant="secondary"><Pencil className="w-4 h-4 mr-1"/>Editar</Button>
                    </Link>
                    <RoleGuard adminOnly>
                      <Button
                        size="sm"
                        variant="destructive"
                        disabled={processing}
                        onClick={() => handleDelete(client.id, client.status)}
                      >
                        {client.status === "active" ? <Trash2 className="w-4 h-4 mr-1"/> : <RotateCcw className="w-4 h-4 mr-1"/>}
                        {client.status === "active" ? "Desativar" : "Ativar"}
                      </Button>
                    </RoleGuard>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <div className="flex justify-end mt-2 gap-1">
          {clients.links.map((link, idx) => (
            <Button
              key={idx}
              variant={link.active ? 'default' : 'outline'}
              disabled={!link.url}
              size="sm"
              onClick={() => link.url && router.get(link.url, {}, { preserveState: true })}
              dangerouslySetInnerHTML={{ __html: link.label }}
            />
          ))}
        </div>
      </div>
    </AppLayout>
  )
}
