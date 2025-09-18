import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { useForm } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import debounce from 'lodash.debounce';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Eye, Download, Trash2, AlertTriangle, Info, AlertCircle, Bug } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

interface User { 
  id: number; 
  name: string; 
}

interface ErrorLog { 
  id: number; 
  level: string;
  message: string;
  user?: User;
  occurred_at: string;
  url?: string;
  method?: string;
  ip_address?: string;
  file?: string;
  line?: number;
}

interface PaginatedLogs {
  data: ErrorLog[];
  links: { url: string | null; label: string; active: boolean }[];
  current_page: number;
  last_page: number;
}

interface Stats {
  total: number;
  by_level: Record<string, number>;
  by_day: Record<string, number>;
}

interface Props {
  logs: PaginatedLogs;
  stats: Stats;
  filters: { level?: string; user_id?: number; days?: number; };
  levels: string[];
  flash?: { success?: string; error?: string };
}

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Logs do Sistema', href: '/logs' },
];

const getLevelIcon = (level: string) => {
  switch (level) {
    case 'error':
      return <AlertTriangle className="h-4 w-4" />;
    case 'warning':
      return <AlertCircle className="h-4 w-4" />;
    case 'info':
      return <Info className="h-4 w-4" />;
    case 'debug':
      return <Bug className="h-4 w-4" />;
    default:
      return <Info className="h-4 w-4" />;
  }
};

const getLevelColor = (level: string) => {
  switch (level) {
    case 'error':
      return 'destructive';
    case 'warning':
      return 'secondary';
    case 'info':
      return 'default';
    case 'debug':
      return 'outline';
    default:
      return 'default';
  }
};

export default function Index({ logs, stats, filters: initialFilters, levels, flash }: Props) {
  const [filters, setFilters] = useState({
    level: initialFilters.level || 'all',
    days: initialFilters.days || 7,
  });

  useEffect(() => {
    if (flash?.success) toast.success(flash.success);
    if (flash?.error) toast.error(flash.error);
  }, [flash]);

  const debouncedFilter = debounce((newFilters) => {
    const searchParams = new URLSearchParams();
    
    if (newFilters.level && newFilters.level !== 'all') {
      searchParams.set('level', newFilters.level);
    }
    
    if (newFilters.days) {
      searchParams.set('days', newFilters.days.toString());
    }

    router.get('/logs', Object.fromEntries(searchParams), {
      preserveState: true,
      replace: true,
    });
  }, 300);

  useEffect(() => {
    debouncedFilter(filters);
  }, [filters]);

  const handleExport = () => {
    // Verificar se há logs para exportar
    if (!logs.data || logs.data.length === 0) {
      toast.error('Não há registros para exportar com os filtros selecionados.');
      return;
    }

    const params = new URLSearchParams();
    if (filters.level && filters.level !== 'all') {
      params.set('level', filters.level);
    }
    if (filters.days) {
      params.set('days', filters.days.toString());
    }
    
    window.location.href = `/logs/export/csv?${params.toString()}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Logs do Sistema" />
      <Toaster position="top-right" />
      
      <div className="space-y-6">
        {/* Estatísticas */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total de Logs</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
              <p className="text-xs text-muted-foreground">Últimos {filters.days} dias</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Erros</CardTitle>
              <AlertTriangle className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-500">{stats.by_level.error || 0}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avisos</CardTitle>
              <AlertCircle className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-500">{stats.by_level.warning || 0}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Informativos</CardTitle>
              <Info className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-500">{stats.by_level.info || 0}</div>
            </CardContent>
          </Card>
        </div>

        {/* Filtros */}
        <Card>
          <CardHeader>
            <CardTitle>Filtros</CardTitle>
            <CardDescription>Filtre os logs por nível e período</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <Select value={filters.level} onValueChange={(value) => setFilters(prev => ({ ...prev, level: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o nível" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos os níveis</SelectItem>
                    {levels.map((level) => (
                      <SelectItem key={level} value={level}>
                        <div className="flex items-center gap-2">
                          {getLevelIcon(level)}
                          {level.charAt(0).toUpperCase() + level.slice(1)}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="flex-1">
                <Select value={filters.days.toString()} onValueChange={(value) => setFilters(prev => ({ ...prev, days: parseInt(value) }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Período" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">Último dia</SelectItem>
                    <SelectItem value="7">Últimos 7 dias</SelectItem>
                    <SelectItem value="30">Últimos 30 dias</SelectItem>
                    <SelectItem value="90">Últimos 90 dias</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <Button 
                onClick={handleExport} 
                variant="outline" 
                disabled={!logs.data || logs.data.length === 0}
              >
                <Download className="h-4 w-4 mr-2" />
                Exportar CSV
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Tabela de Logs */}
        <Card>
          <CardHeader>
            <CardTitle>Logs do Sistema</CardTitle>
            <CardDescription>Lista de logs de erro e eventos do sistema</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nível</TableHead>
                  <TableHead>Mensagem</TableHead>
                  <TableHead>Usuário</TableHead>
                  <TableHead>Data/Hora</TableHead>
                  <TableHead>Arquivo</TableHead>
                  <TableHead>Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs.data.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      Nenhum log encontrado para os filtros aplicados.
                    </TableCell>
                  </TableRow>
                ) : (
                  logs.data.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell>
                        <Badge variant={getLevelColor(log.level)} className="flex items-center gap-1 w-fit">
                          {getLevelIcon(log.level)}
                          {log.level}
                        </Badge>
                      </TableCell>
                      <TableCell className="max-w-xs">
                        <div className="truncate" title={log.message}>
                          {log.message}
                        </div>
                      </TableCell>
                      <TableCell>
                        {log.user ? log.user.name : 'Sistema'}
                      </TableCell>
                      <TableCell>
                        {formatDate(log.occurred_at)}
                      </TableCell>
                      <TableCell className="max-w-xs">
                        {log.file && (
                          <div className="truncate text-sm text-muted-foreground" title={log.file}>
                            {log.file.split('/').pop()}:{log.line}
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            asChild
                          >
                            <Link href={`/logs/${log.id}`}>
                              <Eye className="h-4 w-4" />
                            </Link>
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
            
            {/* Paginação */}
            {logs.links && logs.links.length > 3 && (
              <div className="flex items-center justify-center space-x-2 mt-4">
                {logs.links.map((link, index) => (
                  <Button
                    key={index}
                    variant={link.active ? "default" : "outline"}
                    size="sm"
                    disabled={!link.url}
                    onClick={() => link.url && router.get(link.url)}
                    dangerouslySetInnerHTML={{ __html: link.label }}
                  />
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}