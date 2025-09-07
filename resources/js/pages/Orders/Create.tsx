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
import { Combobox } from "@/components/ui/combobox";
import { WrenchIcon } from 'lucide-react';

interface Vehicle {
  id: string;
  plate: string;
  model: string;
  client: {
    id: string;
    name: string;
  };
}

interface Service {
  id: string;
  name: string;
  price: number;
}

interface OrderService {
  service: Service;
  quantity: number;
}

interface Props {
  vehicles: Vehicle[];
  services: Service[];
}

const PAYMENT_METHODS_OPTIONS = [
  { value: 'pix', label: 'Pix' },
  { value: 'money', label: 'Dinheiro' },
  { value: 'card', label: 'Cartão' },
];

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Ordens de Serviço', href: '/orders' },
  { title: 'Nova Ordem de Serviço', href: '/orders/create' },
];

export default function Create({ vehicles, services}: Props) {
  const { data, setData, post, processing, errors } = useForm({
    vehicle_id: '',
    services: [] as OrderService[],
    total: 0,
    payment_method: '',
  });

  const [selectedService, setSelectedService] = useState<string>('');

  function addService() {
    if (!selectedService) return;

    const service = services.find(s => s.id === selectedService);
    if (!service) return;

    if (data.services.some(s => s.service.id === service.id)) return;

    const updatedServices = [...data.services, { service, quantity: 1 }];
    setData('services', updatedServices);
    updateTotal(updatedServices);
    setSelectedService('');
  }

  function removeService(serviceId: string) {
    const updatedServices = data.services.filter(s => s.service.id !== serviceId);
    setData('services', updatedServices);
    updateTotal(updatedServices);
  }

  function updateTotal(servicesList: OrderService[]) {
    const total = servicesList.reduce((acc, s) => acc + s.service.price * s.quantity, 0);
    setData('total', total);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    post('/orders');
  }

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Nova Ordem de Serviço" />
      <div className="w-200 mx-auto mt-8">
        <Card>
            <CardHeader>
              
              <CardTitle className='flex gap-2'><WrenchIcon className="w-5 h-5"/>Ordem de Serviço</CardTitle>
            </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6">
              <div>
                <Label htmlFor="vehicle">Selecionar Veículo</Label>
                <Combobox
                  options={vehicles.map(vehicle => ({
                    value: vehicle.id,
                    label: `${vehicle.plate} - ${vehicle.model} (${vehicle.client.name})`
                  }))}
                  value={data.vehicle_id}
                  onValueChange={value => setData('vehicle_id', value)}
                  placeholder="Selecione um veículo"
                  searchPlaceholder="Pesquisar por placa, modelo ou cliente..."
                  emptyMessage="Nenhum veículo encontrado."
                />
                {errors.vehicle_id && <p className="text-red-500 text-sm mt-1">{errors.vehicle_id}</p>}
              </div>

              <div className="flex gap-2 items-end">
                <div className="flex-1">
                  <Label htmlFor="service">Selecionar Serviço</Label>
                  <Select value={selectedService} onValueChange={setSelectedService}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione um serviço" />
                    </SelectTrigger>
                    <SelectContent >
                      {services.map(s => (
                        <SelectItem key={s.id} value={s.id}>
                          <div className="flex justify-between w-full">
                            <span className="truncate">{s.name}</span>
                            <span className="ml-2 text-right min-w-[80px]">
                              {Number(s.price).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                            </span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button 
                  type="button" 
                  onClick={addService} 
                  disabled={!selectedService} 
                  className={!selectedService ? "cursor-not-allowed opacity-20" : ""}
                >
                  +
                </Button>
              </div>

              {data.services.length > 0 && (
                <div className="border p-4 rounded space-y-2">
                  <div className='pb-5 font-bold'>Serviços:</div>
                  {data.services.map(s => (
                    <div key={s.service.id} className="flex justify-between">
                      <span className='pl-5'>- {s.service.name} - {Number(s.service.price).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                      <Button variant="destructive" size="sm" onClick={() => removeService(s.service.id)}>Remover</Button>
                    </div>
                  ))}

                  <div className="flex justify-left font-bold mt-8">
                    Valor total : {data.total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                  </div>
                </div>
              )}

              <div>
                <Label>Forma de pagamento</Label>
                <Select value={data.payment_method} onValueChange={value => setData('payment_method', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o status" />
                  </SelectTrigger>
                  <SelectContent>
                    {PAYMENT_METHODS_OPTIONS.map(option => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.payment_method && <p className="text-red-500 text-sm mt-1">{errors.payment_method}</p>}
              </div>

              <div className="flex justify-end gap-2 mt-6">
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
