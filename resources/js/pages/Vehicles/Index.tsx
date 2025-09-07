import { Head, Link, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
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

interface Props {
  vehicles: Vehicle[];
}

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Veículos', href: '/vehicles' },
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
  );
}

export default function Index({ vehicles }: Props) {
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
      <div className="flex flex-col gap-6 ml-10 mr-10 mt-8">

        <div className="flex justify-between items-center mb-4">
          <h1 className="text-xl font-bold">Veículos</h1>
          <Link href={route('vehicles.create')}>
            <Button>
              <Plus/>Veículo
            </Button>
          </Link>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Modelo</TableHead>
              <TableHead>Placa</TableHead>
              <TableHead>Cor</TableHead>
              <TableHead>Cliente</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {vehicles.map((vehicle) => (
              <TableRow key={vehicle.id}>
                <TableCell>{vehicle.model}</TableCell>
                <TableCell>{vehicle.plate_formatted ?? vehicle.plate}</TableCell>
                <TableCell>{vehicle.color}</TableCell>
                <TableCell>{vehicle.client.name}</TableCell>
                <TableCell>
                  <div className="flex gap-2 justify-end">
                    <Link href={`/vehicles/${vehicle.id}`}>
                      <ActionButton icon={Eye} variant="secondary">
                        Visualizar
                      </ActionButton>
                    </Link>
                    <Link href={`/vehicles/${vehicle.id}/edit`}>
                      <ActionButton icon={Pencil} variant="secondary">
                        Editar
                      </ActionButton>
                    </Link>
                    <ActionButton
                      icon={Trash2}
                      variant="destructive"
                      disabled={processing}
                      onClick={() => handleDelete(vehicle.id)}
                    >
                      Excluir
                    </ActionButton>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </AppLayout>
  );
}
