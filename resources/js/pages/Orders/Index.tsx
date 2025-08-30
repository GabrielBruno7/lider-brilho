import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { useForm } from '@inertiajs/react';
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
  plate: string;
  model: string;
}

interface StatusFormatted {
  text: string;
  color: string;
}

interface Order {
  id: string;
  client: Client;
  vehicle: Vehicle;
  status: string;
  status_formatted: StatusFormatted;
  total: number;
}

interface Props {
  orders: Order[];
}

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Ordens de Serviço', href: '/orders' },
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

export default function Index({ orders }: Props) {
  const { delete: destroy, processing } = useForm({});

  function handleDelete(id: string) {
    if (!confirm("Tem certeza que deseja excluir esta ordem?")) return;
    destroy(route('orders.destroy', id), {
      onSuccess: () => console.log('Ordem excluída com sucesso'),
    });
  }

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Ordens de Serviço" />
      <div className="flex flex-col gap-6 ml-10 mr-10 mt-8">

        <div className="flex justify-end">
          <Link href={route('orders.create')}>
            <Button>
              <Plus className="w-5 h-5 mr-2" />
              Nova Ordem de Serviço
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
              <TableHead className='text-right'>Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.map(order => (
              <TableRow key={order.id}>
                <TableCell>{order.client.name}</TableCell>
                <TableCell>{order.vehicle.plate} - {order.vehicle.model}</TableCell>
                <TableCell>
                  <span className={`${order.status_formatted.color}`}>
                    {order.status_formatted.text}
                  </span>
                </TableCell>
                <TableCell>
                  {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(order.total)}
                </TableCell>
                <TableCell>
                  <div className="flex gap-2 justify-end">
                    {/* <Link href={`/orders/${order.id}`}>
                      <ActionButton icon={Eye} variant="secondary">Ver</ActionButton>
                    </Link> */}

                    {/* Só mostra o botão de editar se a ordem não estiver concluída ou cancelada */}
                    {order.status !== 'completed' && order.status !== 'canceled' && (
                      <Link href={`/orders/${order.id}/edit`}>
                        <ActionButton icon={Pencil} variant="secondary">Editar</ActionButton>
                      </Link>
                    )}

                    {/* <ActionButton
                      icon={Trash2}
                      variant="destructive"
                      disabled={processing}
                      onClick={() => handleDelete(order.id)}
                    >
                      Excluir
                    </ActionButton> */}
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
