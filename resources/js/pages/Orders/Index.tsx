import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { useForm } from '@inertiajs/react';
import { useState, useEffect } from 'react';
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
import { Plus, Pencil, Eye } from 'lucide-react';
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import toast, { Toaster } from 'react-hot-toast';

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
  filters: { client_name?: string; vehicle_plate?: string; status?: string; paid?: string; };
  flash?: { success?: string; error?: string };
}

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Ordens de Serviço', href: '/orders' },
];

export default function Index({ orders, filters: initialFilters, flash }: Props) {
  const [filters, setFilters] = useState({
    client_name: initialFilters.client_name || '',
    vehicle_plate: initialFilters.vehicle_plate || '',
    status: initialFilters.status || 'all',
    paid: initialFilters.paid || 'all'
  });

  useEffect(() => {
    if (flash?.success) toast.success(flash.success);
    if (flash?.error) toast.error(flash.error);
  }, [flash]);

  const applyFilters = debounce((newFilters: typeof filters) => {
    const query = { ...newFilters };
    if (query.status === 'all') query.status = '';
    if (query.paid === 'all') query.paid = '';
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
      <Toaster position="top-right" />
      <div className="flex flex-col gap-3 ml-6 mr-6 mt-4">

        <div className="flex justify-between items-center mb-2">
          <h1 className="text-xl font-bold">Ordens de Serviço</h1>
          <Link href={route('orders.create')}>
            <Button size="sm">
              <Plus className="w-4 h-4"/>Ordem de Serviço
            </Button>
          </Link>
        </div>

        <Table>
          <TableHeader>
            <TableRow className="h-10">
              <TableHead className="py-2">Cliente</TableHead>
              <TableHead className="py-2">Veículo</TableHead>
              <TableHead className="py-2">Status</TableHead>
              <TableHead className="py-2">Pago</TableHead>
              <TableHead className="text-right py-2">Total</TableHead>
              <TableHead className="text-right py-2">Ações</TableHead>
            </TableRow>
            <TableRow className="h-12">
              <TableCell className="py-1">
                <Input
                  name="client_name"
                  placeholder="Filtrar Cliente"
                  value={filters.client_name}
                  onChange={handleFilterChange}
                  className="h-8"
                />
              </TableCell>
              <TableCell className="py-1">
                <Input
                  name="vehicle_plate"
                  placeholder="Filtrar Placa ou Modelo"
                  value={filters.vehicle_plate}
                  onChange={handleFilterChange}
                  className="h-8"
                />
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
                    <SelectItem value="pending">Aberto</SelectItem>
                    <SelectItem value="in_progress">Em andamento</SelectItem>
                    <SelectItem value="completed">Concluído</SelectItem>
                    <SelectItem value="canceled">Cancelado</SelectItem>
                  </SelectContent>
                </Select>
              </TableCell>
              <TableCell className="py-1">
                <Select
                  value={filters.paid}
                  onValueChange={(value) =>
                    handleFilterChange({ name: 'paid', value })
                  }
                >
                  <SelectTrigger className="w-full h-8">
                    <SelectValue placeholder="Todos" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos</SelectItem>
                    <SelectItem value="true">Pago</SelectItem>
                    <SelectItem value="false">Não Pago</SelectItem>
                  </SelectContent>
                </Select>
              </TableCell>
              <TableCell className="py-1"></TableCell>
              <TableCell className="py-1"></TableCell>
            </TableRow>
          </TableHeader>

          <TableBody>
            {orders.data.map(order => (
              <TableRow key={order.id} className="h-12">
                <TableCell className="py-2">{order.client.name}</TableCell>
                <TableCell className="py-2">{order.vehicle.plate} - {order.vehicle.model}</TableCell>
                <TableCell className="py-2">
                  <span className={order.status_formatted.color}>
                    {order.status_formatted.text}
                  </span>
                </TableCell>
                <TableCell className="py-2">
                  <span className={order.is_paid_formatted.color}>
                    {order.is_paid_formatted.text}
                  </span>
                </TableCell>
                <TableCell className="py-2 text-right">
                  R$ {order.total?.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) || '0,00'}
                </TableCell>
                
                <TableCell className="py-2">
                  <div className="flex gap-1 justify-end">
                    <Link href={`/orders/${order.id}`}>
                      <Button variant="outline" size="sm"><Eye className="w-4 h-4 mr-1" /> Ver</Button>
                    </Link>
                    <Link href={`/orders/${order.id}/edit`}>
                      <Button variant="outline" size="sm"><Pencil className="w-4 h-4 mr-1" /> Editar</Button>
                    </Link>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <div className="flex justify-end mt-2 gap-1">
          {orders.links.map((link, idx) => (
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
  );
}
