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

interface Service {
  id: string;
  name: string;
  description?: string;
  price: number;
}

interface Props {
  services: Service[];
}

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Serviços', href: '/services' },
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

export default function Index({ services }: Props) {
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
      <div className="flex flex-col gap-6 ml-10 mr-10 mt-8">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-xl font-bold">Serviços</h1>
          <Link href={route('services.create')}>
            <Button>
              <Plus/> Serviço
            </Button>
          </Link>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Serviço</TableHead>
              <TableHead>Descrição</TableHead>
              <TableHead>Preço</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {services.map((service) => (
              <TableRow key={service.id}>
                <TableCell>{service.name}</TableCell>
                <TableCell>{service.description ?? "-"}</TableCell>
                <TableCell>
                  {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(service.price)}
                </TableCell>
                <TableCell>
                  <div className="flex gap-2 justify-end">
                    <Link href={`/services/${service.id}/edit`}>
                      <ActionButton icon={Pencil} variant="secondary">Editar</ActionButton>
                    </Link>
                    <ActionButton
                      icon={Trash2}
                      variant="destructive"
                      disabled={processing}
                      onClick={() => handleDelete(service.id)}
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
  )
}
