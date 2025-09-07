import { Head, Link, router } from '@inertiajs/react'
import AppLayout from '@/layouts/app-layout'
import { type BreadcrumbItem } from '@/types'
import { useForm } from '@inertiajs/react'
import { useState, useEffect } from 'react'
import debounce from 'lodash.debounce'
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
import toast, { Toaster } from 'react-hot-toast'

interface Service {
  id: string;
  name: string;
  description?: string;
  price: number;
}

interface PaginatedServices {
  data: Service[];
  links: { url: string | null; label: string; active: boolean }[];
  current_page: number;
  last_page: number;
}

interface Props {
  services: PaginatedServices;
  filters: { name?: string; };
  flash?: { success?: string; error?: string };
}

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Serviços', href: '/services' },
];

export default function Index({ services, filters: initialFilters, flash }: Props) {
  const [filters, setFilters] = useState({
    name: initialFilters.name || ''
  });

  useEffect(() => {
    if (flash?.success) toast.success(flash.success);
    if (flash?.error) toast.error(flash.error);
  }, [flash]);

  const applyFilters = debounce((newFilters: typeof filters) => {
    router.get('/services', newFilters, { preserveState: true, replace: true });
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
    if (!confirm("Tem certeza que deseja excluir este serviço?")) return;

    destroy(route('services.destroy', id), {
      onSuccess: () => {
        console.log('Serviço excluído com sucesso');
      }
    });
  }

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Serviços" />
      <Toaster position="top-right" />
      <div className="flex flex-col gap-3 ml-6 mr-6 mt-4">
        <div className="flex justify-between items-center mb-2">
          <h1 className="text-xl font-bold">Serviços</h1>
          <Link href={route('services.create')}>
            <Button size="sm">
              <Plus className="w-4 h-4"/> Serviço
            </Button>
          </Link>
        </div>

        <Table>
          <TableHeader>
            <TableRow className="h-10">
              <TableHead className="py-2">Serviço</TableHead>
              <TableHead className="py-2">Descrição</TableHead>
              <TableHead className="py-2">Preço</TableHead>
              <TableHead className="text-right py-2">Ações</TableHead>
            </TableRow>
            <TableRow className="h-12">
              <TableCell className="py-1">
                <Input
                  name="name"
                  placeholder="Filtrar Serviço"
                  value={filters.name}
                  onChange={handleFilterChange}
                  className="h-8"
                />
              </TableCell>
              <TableCell className="py-1">
                {/* Descrição não tem filtro */}
              </TableCell>
              <TableCell className="py-1">
                {/* Preço não tem filtro */}
              </TableCell>
              <TableCell className="py-1">
                {/* Ações não tem filtro */}
              </TableCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {services.data.map((service) => (
              <TableRow key={service.id} className="h-12">
                <TableCell className="py-2">{service.name}</TableCell>
                <TableCell className="py-2">{service.description ?? "-"}</TableCell>
                <TableCell className="py-2">
                  {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(service.price)}
                </TableCell>
                <TableCell className="py-2">
                  <div className="flex gap-1 justify-end">
                    <Link href={`/services/${service.id}/edit`}>
                      <Button size="sm" variant="secondary"><Pencil className="w-4 h-4 mr-1"/>Editar</Button>
                    </Link>
                    <Button
                      size="sm"
                      variant="destructive"
                      disabled={processing}
                      onClick={() => handleDelete(service.id)}
                    >
                      <Trash2 className="w-4 h-4 mr-1"/>Excluir
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <div className="flex justify-end mt-2 gap-1">
          {services.links.map((link, idx) => (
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
