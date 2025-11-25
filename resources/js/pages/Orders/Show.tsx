import { Head, Link } from '@inertiajs/react'
import AppLayout from '@/layouts/app-layout'
import { type BreadcrumbItem } from '@/types'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"

interface Client {
  id: string
  name: string
}

interface Vehicle {
  id: string
  plate: string
  model: string
}

interface Order {
  id: string
  status: string
  total: number
  paid: boolean
  payment_method: string;
}

interface Props {
  order: Order
  client: Client
  vehicle: Vehicle
}

const STATUS_OPTIONS: Record<string, string> = {
  pending: 'Aberto',
  in_progress: 'Em andamento',
  completed: 'Concluído',
  canceled: 'Cancelado',
}

const PAYMENT_METHOD_OPTIONS: Record<string, string> = {
  pix: 'Pix',
  money: 'Dinheiro',
  card: 'Cartão',
}

export default function Show({ order, client, vehicle }: Props) {
  const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Ordens de Serviço', href: '/orders' },
    { title: 'Detalhes da Ordem', href: `/orders/${order.id}` },
  ]

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Detalhews da Ordem de Serviço" />
      <div className="w-200 mx-auto mt-8">
        <Card>
          <CardHeader>
            <CardTitle>Detalhes da Ordem</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
            <div>
              <Label>Cliente</Label>
              <Input value={client.name} readOnly />
            </div>

            <div>
              <Label>Veículo</Label>
              <Input value={`${vehicle.plate} - ${vehicle.model}`} readOnly />
            </div>

            <div>
              <Label>Status</Label>
              <Input value={STATUS_OPTIONS[order.status]} readOnly />
            </div>

            <div>
              <Label>Valor Total</Label>
              <Input 


                value={`R$ ${order.total?.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) || '0,00'}`} 
                readOnly 
              />
            </div>

            <div>
              <Label>Pago</Label>
              <Input value={order.paid ? "Pago" : "Não pago"} readOnly />
            </div>

            <div>
              <Label>Forma de pagamento</Label>
              <Input value={PAYMENT_METHOD_OPTIONS[order.payment_method]} readOnly />
            </div>

            <div className="flex justify-end gap-2 mt-6 col-span-full">
              <Link href={`/orders/${order.id}/edit`}>
                <Button>Editar</Button>
              </Link>
              <Link href="/orders">
                <Button variant="secondary">Voltar</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  )
}
