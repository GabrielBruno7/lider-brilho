import { Head, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Input } from "@/components/ui/input";
import { useState, useEffect } from 'react';
import debounce from 'lodash.debounce';
import { Download, TrendingUp, DollarSign, FileText, Calendar, Filter, HelpCircle } from "lucide-react";
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { formatCurrency } from "@/lib/currency";
import toast, { Toaster } from 'react-hot-toast';

interface Order {
  id: number;
  client: string;
  value: number;
  date: string;
}

interface ReportData {
  total_orders: number;
  total_value: number;
  orders: Order[];
}

interface Props {
  report: ReportData;
  start_date?: string;
  end_date?: string;
  flash?: { success?: string; error?: string };
}

export default function Report({ report: initialReport, start_date, end_date, flash }: Props) {
  const [report, setReport] = useState<ReportData>(initialReport);
  const [startDate, setStartDate] = useState(start_date || '');
  const [endDate, setEndDate] = useState(end_date || '');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (flash?.success) toast.success(flash.success);
    if (flash?.error) toast.error(flash.error);
  }, [flash]);

  // Função para buscar o relatório via Inertia
  const fetchReport = debounce((start?: string, end?: string) => {
    setIsLoading(true);
    const params: Record<string, string> = {};
    if (start) params.start_date = start;
    if (end) params.end_date = end;

    router.get('/dashboard/report', params, {
      preserveState: true,
      onSuccess: (page: any) => {
        setReport(page.props.report);
        setIsLoading(false);
      },
      onError: () => {
        setIsLoading(false);
      }
    });
  }, 400);

  useEffect(() => {
    fetchReport(startDate, endDate);
  }, [startDate, endDate]);

  // Calcular métricas adicionais
  const averageOrderValue = report.total_orders > 0 ? Number(report.total_value) / report.total_orders : 0;
  const periodDays = startDate && endDate ? 
    Math.ceil((new Date(endDate).getTime() - new Date(startDate).getTime()) / (1000 * 60 * 60 * 24)) + 1 : 
    7;
  const dailyAverage = Number(report.total_value) / periodDays;

  // Função para gerar PDF
  const exportPDF = () => {
    // Verificar se há dados para exportar
    if (!report.orders || report.orders.length === 0) {
      toast.error('Não há dados para exportar no período selecionado.');
      return;
    }

    const doc = new jsPDF();

    // Cabeçalho
    doc.setFontSize(20);
    doc.setTextColor(41, 128, 185);
    doc.text('Relatório Financeiro', 14, 20);

    // Período
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    const period = startDate && endDate ? 
      `Período: ${startDate.split('-').reverse().join('/')} - ${endDate.split('-').reverse().join('/')}` :
      'Período: Últimos 7 dias';
    doc.text(period, 14, 30);

    // Métricas principais
    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text('RESUMO EXECUTIVO', 14, 45);
    
    doc.setFontSize(10);
    doc.text(`• Total de Serviços: ${report.total_orders}`, 14, 55);
    doc.text(`• Faturamento Total: ${formatCurrency(Number(report.total_value))}`, 14, 62);
    doc.text(`• Ticket Médio: ${formatCurrency(averageOrderValue)}`, 14, 69);
    doc.text(`• Média Diária: ${formatCurrency(dailyAverage)}`, 14, 76);

    // Tabela detalhada
    const tableData = report.orders.map(o => [
      o.client,
      formatCurrency(Number(o.value)),
      o.date.split('-').reverse().join('/'),
    ]);

    autoTable(doc, {
      head: [['Cliente', 'Valor', 'Data']],
      body: tableData,
      startY: 85,
      styles: { fontSize: 9 },
      headStyles: { fillColor: [41, 128, 185], textColor: 255, halign: 'center' },
      columnStyles: {
        1: { halign: 'right' },
        2: { halign: 'center' },
      },
    });

    doc.save(`relatorio_financeiro_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  return (
    <AppLayout breadcrumbs={[{ title: 'Financeiro', href: '/dashboard/report' }]}>
      <Head title="Relatório Financeiro" />
      <Toaster position="top-right" />
      <TooltipProvider>
        <div className="space-y-6 p-6">
        {/* Header Section */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Relatório Financeiro</h1>
            <p className="text-muted-foreground">
              Acompanhe o desempenho financeiro dos seus serviços
            </p>
          </div>
          
          <Button 
            onClick={exportPDF} 
            className="flex items-center gap-2 lg:w-auto"
            disabled={!report.orders || report.orders.length === 0}
          >
            <Download className="w-4 h-4" />
            Exportar PDF
          </Button>
        </div>

        {/* Filtros */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="w-5 h-5" />
              Filtros
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex flex-col space-y-2">
                <label className="text-sm font-medium">Data Início</label>
                <Input
                  type="date"
                  value={startDate}
                  onChange={e => setStartDate(e.target.value)}
                  max={new Date().toISOString().split('T')[0]}
                  className="w-full sm:w-auto"
                />
              </div>
              <div className="flex flex-col space-y-2">
                <label className="text-sm font-medium">Data Fim</label>
                <Input
                  type="date"
                  value={endDate}
                  onChange={e => setEndDate(e.target.value)}
                  max={new Date().toISOString().split('T')[0]}
                  className="w-full sm:w-auto"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total de Serviços</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{report.total_orders}</div>
              <p className="text-xs text-muted-foreground">
                {periodDays > 1 ? `${periodDays} dias` : 'hoje'}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="flex items-center gap-2">
                <CardTitle className="text-sm font-medium">Faturamento Total</CardTitle>
                <Tooltip>
                  <TooltipTrigger>
                    <HelpCircle className="h-3 w-3 text-muted-foreground hover:text-foreground" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Soma total de todas as receitas/vendas no período selecionado</p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatCurrency(Number(report.total_value))}
              </div>
              <p className="text-xs text-muted-foreground">
                Receita no período
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="flex items-center gap-2">
                <CardTitle className="text-sm font-medium">Ticket Médio</CardTitle>
                <Tooltip>
                  <TooltipTrigger>
                    <HelpCircle className="h-3 w-3 text-muted-foreground hover:text-foreground" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Valor médio gasto por cliente (Faturamento ÷ Número de serviços)</p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatCurrency(averageOrderValue)}
              </div>
              <p className="text-xs text-muted-foreground">
                Por serviço realizado
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="flex items-center gap-2">
                <CardTitle className="text-sm font-medium">Média Diária</CardTitle>
                <Tooltip>
                  <TooltipTrigger>
                    <HelpCircle className="h-3 w-3 text-muted-foreground hover:text-foreground" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Faturamento médio por dia no período (Faturamento ÷ Dias)</p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatCurrency(dailyAverage)}
              </div>
              <p className="text-xs text-muted-foreground">
                Faturamento por dia
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Tabela de Pedidos */}
        <Card className="flex flex-col">
          <CardHeader className="flex-shrink-0">
            <CardTitle className="flex items-center justify-between">
              <span>Serviços Realizados</span>
              <div className="flex items-center gap-2">
                <Badge variant="secondary">{report.orders.length} registros</Badge>
                {report.orders.length > 10 && (
                  <Badge variant="outline" className="text-xs">
                    Scroll ↓
                  </Badge>
                )}
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 overflow-hidden">
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="text-muted-foreground">Carregando...</div>
              </div>
            ) : report.orders.length > 0 ? (
              <div className="relative">
                <div className="rounded-md border max-h-96 overflow-y-auto scrollbar-thin scrollbar-thumb-border scrollbar-track-transparent">
                  <Table>
                    <TableHeader className="sticky top-0 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 z-10 border-b">
                      <TableRow>
                        <TableHead>Cliente</TableHead>
                        <TableHead className="text-right">Valor</TableHead>
                        <TableHead className="text-center">Data</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {report.orders.map(order => (
                        <TableRow key={order.id}>
                          <TableCell className="font-medium">{order.client}</TableCell>
                          <TableCell className="text-right font-mono">
                            {formatCurrency(Number(order.value))}
                          </TableCell>
                          <TableCell className="text-center">
                            {order.date.split('-').reverse().join('/')}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
                {/* Gradiente indicador de scroll */}
                {report.orders.length > 10 && (
                  <div className="absolute bottom-0 left-0 right-0 h-6 bg-gradient-to-t from-background/80 to-transparent pointer-events-none rounded-b-md" />
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold">Nenhum serviço encontrado</h3>
                <p className="text-muted-foreground">
                  Não há registros para o período selecionado.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
        </div>
      </TooltipProvider>
    </AppLayout>
  );
}
