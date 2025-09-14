import { Head } from "@inertiajs/react";
import AppLayout from "@/layouts/app-layout";
import { type BreadcrumbItem } from "@/types";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Car, Clock, CheckCircle, DollarSign } from "lucide-react";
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

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Dashboard" />
      <Toaster position="top-right" />

      <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4 overflow-x-auto">

        <div className="grid gap-4 md:grid-cols-4">
          <Card className="shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Ordens Hoje</CardTitle>
              <Car className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{ordersToday}</p>
            </CardContent>
          </Card>

          <Card className="shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Em Andamento</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{ordersInProgress}</p>
            </CardContent>
          </Card>

          <Card className="shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Finalizadas</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{ordersFinished}</p>
            </CardContent>
          </Card>

            <Card className="shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Faturamento semanal</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <p className="text-2xl font-bold">R$ {revenueWeek}</p>
            </CardContent>
            </Card>

        </div>

        <div className="rounded-xl border p-4 shadow-sm bg-background">
          <h2 className="text-lg font-semibold mb-4">Últimas Ordens</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-muted-foreground">
                  <th className="p-2">#</th>
                  <th className="p-2">Cliente</th>
                  <th className="p-2">Veículo</th>
                  <th className="p-2">Status</th>
                  <th className="p-2">Valor</th>
                  <th className="p-2">Pagamento</th>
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
    </AppLayout>
  );
}
