import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { useForm } from '@inertiajs/react';
import { useState } from 'react';
import debounce from 'lodash.debounce';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Plus, Pencil } from 'lucide-react';
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface Client { id: string; name: string; }
interface Vehicle { id: string; plate: string; model: string; }
interface StatusFormatted { text: string; color: string; }
interface IsPaidFormatted { text: string; color: string; }
interface Order { id: string; client: Client; vehicle: Vehicle; status: string; is_paid_formatted: IsPaidFormatted; status_formatted: StatusFormatted; total: number; }

interface PaginatedOrders {
  data: Order[];
  links: { url: string | null; label: string; active: boolean }[];
  current_page: number;
  last_page: number;
}

interface Props {
  orders: PaginatedOrders;
  filters: { client_name?: string; vehicle_plate?: string; status?: string; };
}

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Ordens de Serviço', href: '/orders' },
];

function ActionButton({ icon: Icon, children, ...props }: React.ComponentProps<typeof Button> & { icon: any }) {
  return (
    <Button {...props} size="sm" className={`min-w-[110px] justify-center gap-2 ${props.className ?? ""}`}>
      <Icon className="w-4 h-4" />
      {children}
    </Button>
  );
}

export default function Index({ orders, filters: initialFilters }: Props) {
  const [filters, setFilters] = useState({
    client_name: initialFilters.client_name || '',
    vehicle_plate: initialFilters.vehicle_plate || '',
    status: initialFilters.status || 'all'
  });

  const { delete: destroy, processing } = useForm({});

  function handleDelete(id: string) {
    if (!confirm("Tem certeza que deseja excluir esta ordem?")) return;
    destroy(route('orders.destroy', id), { onSuccess: () => console.log('Ordem excluída com sucesso') });
  }

  const applyFilters = debounce((newFilters: typeof filters) => {
    const query = { ...newFilters };

    if (query.status === 'all') query.status = '';
    router.get('/orders', query, { preserveState: true, replace: true });
  }, 500);

  function handleFilterChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement> | any) {
    const newFilters = {
      ...filters,
      name: e.target?.name ?? e.name,
      value: e.target?.value ?? e.value
    };
    setFilters({ ...filters, [e.target?.name ?? e.name]: e.target?.value ?? e.value });
    applyFilters({ ...filters, [e.target?.name ?? e.name]: e.target?.value ?? e.value });
  }

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Ordens de Serviço" />
      <div className="flex flex-col gap-6 ml-10 mr-10 mt-8">
        <div className="flex justify-end">
          <Link href={route('orders.create')}>
            <Button>
              <Plus className="w-5 h-5 mr-2" /> Nova Ordem de Serviço
            </Button>
          </Link>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Cliente</TableHead>
              <TableHead>Veículo</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Valor Total</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
            <TableRow>
              <TableCell>
                <Input
                  name="client_name"
                  placeholder="Filtrar Cliente"
                  value={filters.client_name}
                  onChange={handleFilterChange}
                />
              </TableCell>
              <TableCell>
                <Input
                  name="vehicle_plate"
                  placeholder="Filtrar Placa"
                  value={filters.vehicle_plate}
                  onChange={handleFilterChange}
                />
              </TableCell>
              <TableCell>
                <Select
                  value={filters.status}
                  onValueChange={(value) =>
                    handleFilterChange({ name: 'status', value })
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Todos" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos</SelectItem>
                    <SelectItem value="pending">Aberto</SelectItem>
                    <SelectItem value="in_progress">Em andamento</SelectItem>
                    <SelectItem value="completed">Concluído</SelectItem>
                    <SelectItem value="canceled">Cancelado</SelectItem>
                  </SelectContent>
                </Select>
              </TableCell>
            </TableRow>
          </TableHeader>

          <TableBody>
            {orders.data.map(order => (
              <TableRow key={order.id}>
                <TableCell>{order.client.name}</TableCell>
                <TableCell>{order.vehicle.plate} - {order.vehicle.model}</TableCell>
                <TableCell>
                  <span className={order.status_formatted.color}>
                    {order.status_formatted.text}
                  </span>
                </TableCell>
                <TableCell>
                    {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(order.total)} &nbsp;&nbsp;
                    <span className={order.is_paid_formatted.color}>
                      {order.is_paid_formatted.text}
                    </span>
                </TableCell>
                <TableCell>
                  <div className="flex gap-2 justify-end">
                      <Link href={`/orders/${order.id}/edit`}>
                        <ActionButton icon={Pencil} variant="secondary">Editar</ActionButton>
                      </Link>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <div className="flex justify-end mt-4 gap-2">
          {orders.links.map((link, idx) => (
            <Button
              key={idx}
              variant={link.active ? 'default' : 'outline'}
              disabled={!link.url}
              onClick={() => link.url && router.get(link.url, {}, { preserveState: true })}
              dangerouslySetInnerHTML={{ __html: link.label }}
            />
          ))}
        </div>
      </div>
    </AppLayout>
  );
}
