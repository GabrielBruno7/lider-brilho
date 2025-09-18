import { Head, router } from "@inertiajs/react";
import AppLayout from "@/layouts/app-layout";
import { type BreadcrumbItem } from "@/types";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Car, Clock, CheckCircle, DollarSign, HelpCircle } from "lucide-react";
import toast, { Toaster } from 'react-hot-toast';
import { useEffect } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
  { title: "Dashboard", href: "/dashboard" },
];

type OrderItem = {
  id: string;
  short_id: string;
  status: { text: string; color: string };
  client: string;
  vehicle: string;
  total: number;
  paid: { text: string; color: string };
};

type DashboardProps = {
  ordersToday: number;
  ordersInProgress: number;
  ordersFinished: number;
  revenueWeek: number;
  latestOrders: OrderItem[];
  flash?: { success?: string; error?: string };
};

export default function Dashboard({
  ordersToday,
  ordersInProgress,
  ordersFinished,
  revenueWeek,
  latestOrders,
  flash,
}: DashboardProps) {
  useEffect(() => {
    if (flash?.success) toast.success(flash.success);
    if (flash?.error) toast.error(flash.error);
  }, [flash]);

  // Recarregar dados automaticamente quando entrar no dashboard
  useEffect(() => {
    const reloadDashboard = () => {
      router.reload({
        only: ['ordersToday', 'ordersInProgress', 'ordersFinished', 'revenueWeek', 'latestOrders'],
      });
    };

    // Recarregar imediatamente ao montar o componente
    reloadDashboard();

    // Configurar intervalo para recarregar a cada 30 segundos
    const interval = setInterval(reloadDashboard, 30000);

    // Limpar intervalo quando componente for desmontado
    return () => {
      clearInterval(interval);
    };
  }, []);

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Dashboard" />
      <Toaster position="top-right" />
      <TooltipProvider>
        <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4 overflow-x-auto">

          <div className="grid gap-4 md:grid-cols-4">
            <Card className="shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <div className="flex items-center gap-2">
                  <CardTitle className="text-sm font-medium">Ordens Hoje</CardTitle>
                  <Tooltip>
                    <TooltipTrigger>
                      <HelpCircle className="h-3 w-3 text-muted-foreground hover:text-foreground" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Número total de ordens de serviço criadas hoje</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
                <Car className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{ordersToday}</p>
              </CardContent>
            </Card>

            <Card className="shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <div className="flex items-center gap-2">
                  <CardTitle className="text-sm font-medium">Em Andamento</CardTitle>
                  <Tooltip>
                    <TooltipTrigger>
                      <HelpCircle className="h-3 w-3 text-muted-foreground hover:text-foreground" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Ordens que estão sendo executadas atualmente</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{ordersInProgress}</p>
              </CardContent>
            </Card>

            <Card className="shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <div className="flex items-center gap-2">
                  <CardTitle className="text-sm font-medium">Concluídas Hoje</CardTitle>
                  <Tooltip>
                    <TooltipTrigger>
                      <HelpCircle className="h-3 w-3 text-muted-foreground hover:text-foreground" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Ordens finalizadas e entregues hoje</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{ordersFinished}</p>
              </CardContent>
            </Card>

            <Card className="shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <div className="flex items-center gap-2">
                  <CardTitle className="text-sm font-medium">Faturamento Semanal</CardTitle>
                  <Tooltip>
                    <TooltipTrigger>
                      <HelpCircle className="h-3 w-3 text-muted-foreground hover:text-foreground" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Total de receita das ordens concluídas esta semana</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">R$ {revenueWeek}</p>
              </CardContent>
            </Card>

          </div>

        <div className="rounded-xl border p-4 shadow-sm bg-background">
          <div className="flex items-center gap-2 mb-4">
            <h2 className="text-lg font-semibold">Ordens do Dia</h2>
            <Tooltip>
              <TooltipTrigger>
                <HelpCircle className="h-4 w-4 text-muted-foreground hover:text-foreground" />
              </TooltipTrigger>
              <TooltipContent>
                <p>Lista das ordens de serviço criadas hoje</p>
              </TooltipContent>
            </Tooltip>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-muted-foreground">
                  <th className="p-2">#</th>
                  <th className="p-2">Cliente</th>
                  <th className="p-2">Veículo</th>
                  <th className="p-2">
                    <div className="flex items-center gap-1">
                      Status
                      <Tooltip>
                        <TooltipTrigger>
                          <HelpCircle className="h-3 w-3" />
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Situação atual da ordem: Aberto, Em andamento, Concluído ou Cancelado</p>
                        </TooltipContent>
                      </Tooltip>
                    </div>
                  </th>
                  <th className="p-2">
                    <div className="flex items-center gap-1">
                      Valor
                      <Tooltip>
                        <TooltipTrigger>
                          <HelpCircle className="h-3 w-3" />
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Valor total dos serviços da ordem</p>
                        </TooltipContent>
                      </Tooltip>
                    </div>
                  </th>
                  <th className="p-2">
                    <div className="flex items-center gap-1">
                      Pagamento
                      <Tooltip>
                        <TooltipTrigger>
                          <HelpCircle className="h-3 w-3" />
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Status do pagamento: Pago ou Não pago</p>
                        </TooltipContent>
                      </Tooltip>
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody>
                {latestOrders.length > 0 ? (
                  latestOrders.map((order) => (
                    <tr key={order.id} className="border-t">
                      <td className="p-2">{order.short_id}</td>
                      <td className="p-2">{order.client}</td>
                      <td className="p-2">{order.vehicle}</td>
                      <td className={`p-2 ${order.status.color}`}>
                        {order.status.text}
                      </td>
                      <td className="p-2">R$ {order.total}</td>
                      <td className={`p-2 ${order.paid.color}`}>
                        {order.paid.text}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="p-4 text-center text-muted-foreground">
                      Nenhuma ordem encontrada.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        </div>
      </TooltipProvider>
    </AppLayout>
  );
}
