import { Head, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useState, useEffect } from 'react';
import debounce from 'lodash.debounce';
import { Download } from "lucide-react";
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable'; // Import correto para Vite + TS
import { Button } from "@/components/ui/button";

interface Order {
  id: number;
  client: string;
  value: number;
  date: string;
}

interface Props {
  report: {
    total_orders: number;
    total_value: number;
    orders: Order[];
  };
  start_date?: string;
  end_date?: string;
}

export default function Report({ report: initialReport, start_date, end_date }: Props) {
  const [report, setReport] = useState(initialReport);
  const [startDate, setStartDate] = useState(start_date || '');
  const [endDate, setEndDate] = useState(end_date || '');

  // Função para buscar o relatório via Inertia
  const fetchReport = debounce((start?: string, end?: string) => {
    const params: Record<string, string> = {};
    if (start) params.start_date = start;
    if (end) params.end_date = end;

    router.get('/dashboard/report', params, {
      preserveState: true,
      onSuccess: page => {
        setReport(page.props.report);
      },
    });
  }, 400);

  useEffect(() => {
    fetchReport(startDate, endDate);
  }, [startDate, endDate]);

  // Função para gerar PDF
  const exportPDF = () => {
    const doc = new jsPDF();

    // Título
    doc.setFontSize(18);
    doc.text('Relatório de Pedidos', 14, 20);

    // Totais
    doc.setFontSize(12);
    doc.text(`Total de Pedidos: ${report.total_orders}`, 14, 30);
    doc.text(
      `Valor Total: ${report.total_value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}`,
      14,
      36
    );

    // Tabela
    const tableData = report.orders.map(o => [
      o.client,
      o.value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }),
      o.date.split('-').reverse().join('/'),
    ]);

    autoTable(doc, {
      head: [['Cliente', 'Valor', 'Data']],
      body: tableData,
      startY: 45,
      styles: { fontSize: 10 },
      headStyles: { fillColor: [41, 128, 185], textColor: 255, halign: 'center' },
      columnStyles: {
        1: { halign: 'right' }, // Valor alinhado à direita
      },
    });

    doc.save(`relatorio_financeiro.pdf`);
  };    

  return (
    <AppLayout breadcrumbs={[{ title: 'Financeiro', href: '/dashboard/report' }]}>
      <Head title="Relatório de Pedidos" />

      <div className="flex flex-col gap-6 ml-10 mr-10 mt-8">
        {/* Filtros */}
        <div className="flex gap-4 items-end">
          <div className="flex flex-col">
            <label className="text-sm font-medium mb-1">Data Início</label>
            <Input
              type="date"
              value={startDate}
              onChange={e => setStartDate(e.target.value)}
              max={new Date().toISOString().split('T')[0]}
            />
          </div>
          <div className="flex flex-col">
            <label className="text-sm font-medium mb-1">Data Fim</label>
            <Input
              type="date"
              value={endDate}
              onChange={e => setEndDate(e.target.value)}
              max={new Date().toISOString().split('T')[0]}
            />
          </div>

            <div className="flex flex-col">
                <Button onClick={exportPDF} className="ml-auto flex items-center gap-2">
                <Download className="w-4 h-4" />
                Exportar PDF
                </Button>
            </div>
        </div>

        {/* Cards de total */}
        <div className="grid grid-cols-2 gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Serviços Realizados:</CardTitle>
            </CardHeader>
            <CardContent className="text-2xl font-bold">{report.total_orders}</CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Valor Total:</CardTitle>
            </CardHeader>
            <CardContent className="text-2xl font-bold">
              {report.total_value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
            </CardContent>
          </Card>
        </div>

        {/* Tabela */}
        <Table className="mt-6">
          <TableHeader>
            <TableRow>
              <TableHead>Cliente</TableHead>
              <TableHead className="text-right">Valor</TableHead>
              <TableHead>Data</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {report.orders.map(order => (
              <TableRow key={order.id}>
                <TableCell>{order.client}</TableCell>
                <TableCell className="text-right">
                  {order.value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                </TableCell>
                <TableCell>{order.date.split('-').reverse().join('/')}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </AppLayout>
  );
}
