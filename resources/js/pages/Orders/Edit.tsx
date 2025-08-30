import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { useForm } from '@inertiajs/react';
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";

interface Client {
  id: string;
  name: string;
}

interface Vehicle {
  id: string;
  plate: string;
  model: string;
}

interface Order {
  id: string;
  status: string;
  total: number;
}

interface Props {
  order: Order;
  client: Client;
  vehicle: Vehicle;
}

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Aberto' },
  { value: 'in_progress', label: 'Em andamento' },
  { value: 'completed', label: 'Concluído' },
  { value: 'canceled', label: 'Cancelado' },
];

export default function Edit({ order, client, vehicle }: Props) {
  const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Ordens de Serviço', href: '/orders' },
    { title: 'Editar Ordem', href: `/orders/${order.id}/edit` },
  ];

  const { data, setData, put, processing, errors } = useForm({
    status: order.status,
    total: order.total,
  });

  const [formattedTotal, setFormattedTotal] = useState(
    order.total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
  );

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    put(`/orders/${order.id}`, {
      status: data.status,
      total: data.total,
    });
  }

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Editar Ordem de Serviço" />
      <div className="max-w-2xl mx-auto mt-8">
        <Card>
          <CardHeader>
            <CardTitle>Editar Ordem de Serviço</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">

              {/* Cliente */}
              <div>
                <Label>Cliente</Label>
                <Input value={client.name} readOnly />
              </div>

              {/* Veículo */}
              <div>
                <Label>Veículo</Label>
                <Input value={`${vehicle.plate} - ${vehicle.model}`} readOnly />
              </div>

              {/* Status */}
              <div>
                <Label>Status</Label>
                <Select value={data.status} onValueChange={value => setData('status', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o status" />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUS_OPTIONS.map(option => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.status && <p className="text-red-500 text-sm mt-1">{errors.status}</p>}
              </div>

              {/* Total */}
              <div>
                <Label>Valor Total</Label>
                <Input value={formattedTotal} readOnly />
              </div>

              {/* Botões */}
              <div className="flex justify-end gap-2 mt-6 col-span-full">
                <Button type="submit" disabled={processing}>Salvar</Button>
                <Link href="/orders">
                  <Button variant="secondary">Cancelar</Button>
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
