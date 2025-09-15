import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { useForm } from '@inertiajs/react';
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Combobox } from "@/components/ui/combobox";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  WrenchIcon, 
  CarIcon, 
  CreditCardIcon, 
  CheckCircleIcon,
  SearchIcon,
  DollarSignIcon,
  UserIcon
} from 'lucide-react';
import { cn } from "@/lib/utils";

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
  { value: 'pix', label: 'PIX', icon: '🏦' },
  { value: 'money', label: 'Dinheiro', icon: '💵' },
  { value: 'card', label: 'Cartão', icon: '💳' },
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

  const [selectedServices, setSelectedServices] = useState<Set<string>>(new Set());

  // Validações
  const isFormValid = data.vehicle_id && selectedServices.size > 0 && data.payment_method;
  const selectedVehicle = vehicles.find(v => v.id === data.vehicle_id);

  function toggleService(serviceId: string) {
    const service = services.find(s => s.id === serviceId);
    if (!service) return;

    const newSelectedServices = new Set(selectedServices);
    
    if (newSelectedServices.has(serviceId)) {
      newSelectedServices.delete(serviceId);
      const updatedServices = data.services.filter(s => s.service.id !== serviceId);
      setData('services', updatedServices);
      updateTotal(updatedServices);
    } else {
      newSelectedServices.add(serviceId);
      const updatedServices = [...data.services, { service, quantity: 1 }];
      setData('services', updatedServices);
      updateTotal(updatedServices);
    }
    
    setSelectedServices(newSelectedServices);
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
      <div className="container mx-auto px-4 py-2 max-w-7xl h-[calc(100vh-120px)] flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="mb-4 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <WrenchIcon className="w-4 h-4 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">Nova Ordem de Serviço</h1>
              <p className="text-xs text-muted-foreground">Crie uma nova ordem de serviço selecionando veículo e serviços</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 flex flex-col min-h-0 overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 flex-1 min-h-0 overflow-hidden">
            
            {/* Coluna 1: Seleção de Veículo */}
            <div className="lg:col-span-1 flex flex-col min-h-0 overflow-hidden">
              <div className="space-y-3 flex-1 flex flex-col min-h-0 overflow-y-auto">
                <Card className="flex-shrink-0">
                  <CardHeader className="pb-2">
                    <CardTitle className="flex items-center gap-2 text-base">
                      <CarIcon className="w-4 h-4 text-primary" />
                      Selecionar Veículo
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pb-3">
                    <div className="space-y-2">
                      <Combobox
                        options={vehicles.map(vehicle => ({
                          value: vehicle.id,
                          label: `${vehicle.plate} - ${vehicle.model}`
                        }))}
                        value={data.vehicle_id}
                        onValueChange={value => setData('vehicle_id', value)}
                        placeholder="Pesquisar veículo..."
                        searchPlaceholder="Digite a placa ou modelo..."
                        emptyMessage="Nenhum veículo encontrado."
                      />
                      {errors.vehicle_id && (
                        <p className="text-destructive text-xs">{errors.vehicle_id}</p>
                      )}
                      
                      {selectedVehicle && (
                        <div className="p-2 bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-md">
                          <div className="flex items-center gap-2">
                            <CheckCircleIcon className="w-3 h-3 text-green-600 dark:text-green-400 flex-shrink-0" />
                            <div className="min-w-0">
                              <p className="font-medium text-green-800 dark:text-green-200 text-xs truncate">
                                {selectedVehicle.plate} - {selectedVehicle.model}
                              </p>
                              <p className="text-xs text-green-600 dark:text-green-400 flex items-center gap-1 truncate">
                                <UserIcon className="w-2 h-2 flex-shrink-0" />
                                {selectedVehicle.client.name}
                              </p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* Forma de Pagamento */}
                <Card className="flex-shrink-0">
                  <CardHeader className="pb-2">
                    <CardTitle className="flex items-center gap-2 text-base">
                      <CreditCardIcon className="w-4 h-4 text-primary" />
                      Forma de Pagamento
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pb-3">
                    <div className="grid grid-cols-1 gap-1">
                      {PAYMENT_METHODS_OPTIONS.map(option => (
                        <div key={option.value}>
                          <label
                            className={cn(
                              "flex items-center gap-2 p-2 border rounded-md cursor-pointer transition-all text-xs",
                              data.payment_method === option.value
                                ? "border-primary bg-primary/5 shadow-sm"
                                : "border-border hover:border-primary/50"
                            )}
                          >
                            <input
                              type="radio"
                              name="payment_method"
                              value={option.value}
                              checked={data.payment_method === option.value}
                              onChange={(e) => setData('payment_method', e.target.value)}
                              className="sr-only"
                            />
                            <span className="text-sm">{option.icon}</span>
                            <span className="font-medium text-foreground">{option.label}</span>
                            {data.payment_method === option.value && (
                              <CheckCircleIcon className="w-3 h-3 text-primary ml-auto" />
                            )}
                          </label>
                        </div>
                      ))}
                    </div>
                    {errors.payment_method && (
                      <p className="text-destructive text-xs mt-1">{errors.payment_method}</p>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Coluna 2: Seleção de Serviços */}
            <div className="lg:col-span-1 flex flex-col min-h-0">
              <Card className="flex-1 flex flex-col min-h-0">
                <CardHeader className="pb-2 flex-shrink-0">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <SearchIcon className="w-4 h-4 text-primary" />
                    Selecionar Serviços
                  </CardTitle>
                  <p className="text-xs text-muted-foreground">
                    Marque os serviços que serão realizados
                  </p>
                </CardHeader>
                <CardContent className="flex-1 min-h-0 pb-3">
                  <div className="space-y-1 h-full overflow-y-auto pr-2">
                    {services.map(service => (
                      <div key={service.id}>
                        <label
                          className={cn(
                            "flex items-center gap-2 p-2 border rounded-md cursor-pointer transition-all text-xs",
                            selectedServices.has(service.id)
                              ? "border-primary bg-primary/5 shadow-sm"
                              : "border-border hover:border-primary/50"
                          )}
                        >
                          <Checkbox
                            checked={selectedServices.has(service.id)}
                            onCheckedChange={() => toggleService(service.id)}
                            className="h-3 w-3"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-foreground truncate text-xs">
                              {service.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {Number(service.price).toLocaleString('pt-BR', { 
                                style: 'currency', 
                                currency: 'BRL' 
                              })}
                            </p>
                          </div>
                          {selectedServices.has(service.id) && (
                            <Badge variant="secondary" className="bg-primary/10 text-primary text-xs px-1 py-0">
                              ✓
                            </Badge>
                          )}
                        </label>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Coluna 3: Resumo */}
            <div className="lg:col-span-1 flex flex-col min-h-0">
              <Card className="flex-1 flex flex-col min-h-0">
                <CardHeader className="pb-2 flex-shrink-0">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <DollarSignIcon className="w-4 h-4 text-primary" />
                    Resumo do Pedido
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex-1 min-h-0 flex flex-col pb-3">
                  <div className="flex-1 min-h-0">
                    {data.services.length > 0 ? (
                      <>
                        <div className="space-y-1 overflow-y-auto max-h-[200px] mb-3">
                          {data.services.map(item => (
                            <div key={item.service.id} className="flex justify-between items-start">
                              <div className="flex-1 min-w-0 mr-2">
                                <p className="font-medium text-xs text-foreground truncate">
                                  {item.service.name}
                                </p>
                              </div>
                              <p className="text-xs font-medium text-foreground">
                                {Number(item.service.price).toLocaleString('pt-BR', { 
                                  style: 'currency', 
                                  currency: 'BRL' 
                                })}
                              </p>
                            </div>
                          ))}
                        </div>
                        
                        <Separator className="my-2" />
                        
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-bold text-foreground">Total</span>
                          <span className="text-base font-bold text-primary">
                            {data.total.toLocaleString('pt-BR', { 
                              style: 'currency', 
                              currency: 'BRL' 
                            })}
                          </span>
                        </div>
                      </>
                    ) : (
                      <div className="text-center py-4">
                        <div className="w-8 h-8 mx-auto mb-2 bg-muted rounded-full flex items-center justify-center">
                          <WrenchIcon className="w-4 h-4 text-muted-foreground" />
                        </div>
                        <p className="text-muted-foreground text-xs">Nenhum serviço selecionado</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Botões de Ação */}
          <Card className="mt-3 flex-shrink-0">
            <CardContent className="p-3">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <CheckCircleIcon className="w-3 h-3" />
                  <span>
                    {isFormValid ? 'Pronto para criar ordem' : 'Preencha todos os campos obrigatórios'}
                  </span>
                </div>
                <div className="flex gap-2">
                  <Link href="/orders">
                    <Button variant="outline" type="button" size="sm">
                      Cancelar
                    </Button>
                  </Link>
                  <Button 
                    type="submit" 
                    disabled={processing || !isFormValid}
                    size="sm"
                    className={cn(
                      "min-w-[100px]",
                      !isFormValid && "opacity-50 cursor-not-allowed"
                    )}
                  >
                    {processing ? "Criando..." : "Criar Ordem"}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </form>
      </div>
    </AppLayout>
  );
}
