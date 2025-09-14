import { Head, Link, useForm, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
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
import { Plus, Eye, Pencil, Trash2 } from 'lucide-react';
import { Input } from "@/components/ui/input";
import toast, { Toaster } from 'react-hot-toast';
import { RoleGuard } from '@/components/role-guard';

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

interface PaginatedVehicles {
  data: Vehicle[];
  links: { url: string | null; label: string; active: boolean }[];
  current_page: number;
  last_page: number;
}

interface Props {
  vehicles: PaginatedVehicles;
  filters: { model?: string; plate?: string; client_name?: string; };
  flash?: { success?: string; error?: string };
}

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Veículos', href: '/vehicles' },
];

export default function Index({ vehicles, filters: initialFilters, flash }: Props) {
  const [filters, setFilters] = useState({
    model: initialFilters.model || '',
    plate: initialFilters.plate || '',
    client_name: initialFilters.client_name || ''
  });

  useEffect(() => {
    if (flash?.success) toast.success(flash.success);
    if (flash?.error) toast.error(flash.error);
  }, [flash]);

  const applyFilters = debounce((newFilters: typeof filters) => {
    router.get('/vehicles', newFilters, { preserveState: true, replace: true });
  }, 500);

  function handleFilterChange(e: React.ChangeEvent<HTMLInputElement>) {
    const newFilters = {
      ...filters,
      [e.target.name]: e.target.value
    };
    setFilters(newFilters);
    applyFilters(newFilters);
  }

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
      <Toaster position="top-right" />
      <div className="flex flex-col gap-3 ml-6 mr-6 mt-4">

        <div className="flex justify-between items-center mb-2">
          <h1 className="text-xl font-bold">Veículos</h1>
          <Link href={route('vehicles.create')}>
            <Button size="sm">
              <Plus className="w-4 h-4"/>Veículo
            </Button>
          </Link>
        </div>
        <Table>
          <TableHeader>
            <TableRow className="h-10">
              <TableHead className="py-2">Modelo</TableHead>
              <TableHead className="py-2">Placa</TableHead>
              <TableHead className="py-2">Cor</TableHead>
              <TableHead className="py-2">Cliente</TableHead>
              <TableHead className="text-right py-2">Ações</TableHead>
            </TableRow>
            <TableRow className="h-12">
              <TableCell className="py-1">
                <Input
                  name="model"
                  placeholder="Filtrar Modelo"
                  value={filters.model}
                  onChange={handleFilterChange}
                  className="h-8"
                />
              </TableCell>
              <TableCell className="py-1">
                <Input
                  name="plate"
                  placeholder="Filtrar Placa"
                  value={filters.plate}
                  onChange={handleFilterChange}
                  className="h-8"
                />
              </TableCell>
              <TableCell className="py-1">
              </TableCell>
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
              </TableCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {vehicles.data.map((vehicle) => (
              <TableRow key={vehicle.id} className="h-12">
                <TableCell className="py-2">{vehicle.model}</TableCell>
                <TableCell className="py-2">{vehicle.plate_formatted ?? vehicle.plate}</TableCell>
                <TableCell className="py-2">{vehicle.color}</TableCell>
                <TableCell className="py-2">{vehicle.client.name}</TableCell>
                <TableCell className="py-2">
                  <div className="flex gap-1 justify-end">
                    <Link href={`/vehicles/${vehicle.id}`}>
                      <Button size="sm" variant="secondary">
                        <Eye className="w-4 h-4 mr-1"/>Ver
                      </Button>
                    </Link>
                    <Link href={`/vehicles/${vehicle.id}/edit`}>
                      <Button size="sm" variant="secondary">
                        <Pencil className="w-4 h-4 mr-1"/>Editar
                      </Button>
                    </Link>
                    <RoleGuard adminOnly>
                      <Button
                        size="sm"
                        variant="destructive"
                        disabled={processing}
                        onClick={() => handleDelete(vehicle.id)}
                      >
                        <Trash2 className="w-4 h-4 mr-1"/>Excluir
                      </Button>
                    </RoleGuard>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <div className="flex justify-end mt-2 gap-1">
          {vehicles.links.map((link, idx) => (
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
