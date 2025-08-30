import { Head, Link } from '@inertiajs/react'
import AppLayout from '@/layouts/app-layout'
import { type BreadcrumbItem } from '@/types'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Car } from 'lucide-react'

interface Vehicle {
  id: string
  model: string
  plate: string
  color?: string
  year?: string
  created_at?: string
  updated_at?: string
}

interface Order {
  id: string
  status: string
  status_formatted: {
    text: string
    color: string
  }
  short_id: string
  total: number
  created_at: string
}

interface Props {
  vehicle: Vehicle
  orders: Order[]
}

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Veículos', href: '/vehicles' },
  { title: 'Detalhes do Veículo', href: '#' },
]

export default function Show({ vehicle, orders }: Props) {
  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title={`Veículo - ${vehicle.model}`} />

      <div className="flex flex-col gap-6 ml-10 mr-10 mt-8">
        {/* Botões de Ação */}
        <div className="flex gap-3">
          <Link href={route('vehicles.index')}>
            <Button variant="outline" className="gap-2">
              <ArrowLeft className="w-4 h-4" />
              Voltar
            </Button>
          </Link>
        </div>

        {/* Card de Detalhes */}
        <Card className="shadow-md rounded-2xl">
          <CardHeader>
            <CardTitle className="text-xl font-semibold flex items-center gap-2">
              <Car className="w-5 h-5"/>
              Detalhes do Veículo
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-8">

            <div>
              <p className="text-sm text-gray-500">Modelo</p>
              <p className="text-base font-medium">{vehicle.model}</p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Placa</p>
              <p className="text-base font-medium">{vehicle.plate}</p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Cor</p>
              <p className="text-base font-medium">{vehicle.color ?? "-"}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-md rounded-2xl mt-6">
          <CardHeader>
            <CardTitle className="text-xl font-semibold">
              Serviços do Veículo
            </CardTitle>
          </CardHeader>
          <CardContent>
            {orders.length === 0 ? (
              <p className="text-gray-500">Nenhum serviço registrado ainda.</p>
            ) : (
              <ul className="divide-y divide-gray-200">
                {orders.map(order => (
                  <li key={order.id} className="py-3 flex justify-between">
                    <span className={`text-sm font-medium ${order.status_formatted.color}`}>
                      #{order.short_id} — {order.status_formatted.text}
                    </span>
                    <span className="font-medium">
                      {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(order.total)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  )
}
