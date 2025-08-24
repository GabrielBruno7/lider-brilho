import { Head, Link } from '@inertiajs/react'
import AppLayout from '@/layouts/app-layout'
import { type BreadcrumbItem } from '@/types'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Pencil, Car, User } from 'lucide-react' // <- adicionei Car e User

interface Vehicle {
  id: string
  model: string
  plate: string
  color?: string
  year?: string
  created_at?: string
  updated_at?: string
}

interface Client {
  id: string
  name: string
  document?: string
  phone: string
  phone_formatted?: string
  plate?: string
  plate_formatted?: string
  status: 'active' | 'inactive'
  created_at?: string
  updated_at?: string
  vehicles?: Vehicle[]
}

interface Props {
  client: Client
}

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Clientes', href: '/clients' },
  { title: 'Detalhes do Cliente', href: '#' },
]

export default function Show({ client }: Props) {
  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title={`Cliente - ${client.name}`} />

      <div className="flex flex-col gap-6 ml-10 mr-10 mt-8">
        <div className="flex gap-3">
          <Link href={route('clients.index')}>
            <Button variant="outline" className="gap-2">
              <ArrowLeft className="w-4 h-4" />
              Voltar
            </Button>
          </Link>
          <Link href={route('clients.edit', client.id)}>
            <Button className="gap-2">
              <Pencil className="w-4 h-4" />
              Editar
            </Button>
          </Link>
        </div>

        <Card className="shadow-md rounded-2xl">
         <CardHeader>
            <CardTitle className="text-xl font-semibold flex items-center gap-2">
              <User className="w-5 h-5"/>
              Detalhes do Cliente
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-8">

            <div>
              <p className="text-sm text-gray-500">Nome</p>
              <p className="text-base font-medium">{client.name}</p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Documento</p>
              <p className="text-base font-medium">{client.document ?? "-"}</p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Telefone</p>
              <p className="text-base font-medium">{client.phone_formatted ?? client.phone}</p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Status</p>
              <p className={`text-base font-medium ${client.status === 'active' ? 'text-green-600' : 'text-red-600'}`}>
                {client.status === "active" ? "Ativo" : "Inativo"}
              </p>
            </div>

          </CardContent>
        </Card>

        <Card className="shadow-md rounded-2xl mt-6">
          <CardHeader>
            <CardTitle className="text-xl font-semibold flex items-center gap-2">
              <Car className="w-5 h-5"/>
              Veículos do Cliente
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4">

            {client.vehicles && client.vehicles.length > 0 ? (
              client.vehicles.map((vehicle) => (
                <Card key={vehicle.id} className="shadow-sm rounded-xl p-4">
                  <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 flex-1">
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
                    </div>

                    <div>
                      <Link href={route('vehicles.show', vehicle.id)}>
                        <Button variant="outline" size="sm" className="gap-2">
                          Ver Detalhes
                        </Button>
                      </Link>
                    </div>
                  </div>
                </Card>
              ))
            ) : (
              <p className="text-gray-500">Nenhum veículo cadastrado.</p>
            )}

          </CardContent>
        </Card>

        
      </div>
    </AppLayout>
  )
}
