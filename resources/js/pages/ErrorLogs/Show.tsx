import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, AlertTriangle, Info, AlertCircle, Bug, User, Globe, Calendar, File } from 'lucide-react';

interface User { 
  id: number; 
  name: string; 
  email: string;
}

interface ErrorLog { 
  id: number; 
  level: string;
  message: string;
  exception_class?: string;
  stack_trace?: string;
  file?: string;
  line?: number;
  url?: string;
  method?: string;
  request_data?: Record<string, any>;
  ip_address?: string;
  user_agent?: string;
  context?: Record<string, any>;
  occurred_at: string;
  user?: User;
}

interface Props {
  log: ErrorLog;
}

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Logs do Sistema', href: '/logs' },
  { title: 'Detalhes do Log', href: '#' },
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

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
};

export default function Show({ log }: Props) {
  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title={`Log #${log.id}`} />
      
      <div className="space-y-6">
        {/* Cabeçalho */}
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" asChild>
            <Link href="/logs">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Voltar
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold">Log #{log.id}</h1>
            <p className="text-muted-foreground">Detalhes completos do log do sistema</p>
          </div>
        </div>

        {/* Informações Principais */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {getLevelIcon(log.level)}
              Log {log.level.charAt(0).toUpperCase() + log.level.slice(1)}
              <Badge variant={getLevelColor(log.level)} className="ml-2">
                {log.level}
              </Badge>
            </CardTitle>
            <CardDescription>
              Ocorrido em {formatDate(log.occurred_at)}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h3 className="font-semibold mb-2">Mensagem</h3>
              <p className="text-sm bg-muted p-3 rounded border">{log.message}</p>
            </div>

            {log.exception_class && (
              <div>
                <h3 className="font-semibold mb-2">Classe da Exceção</h3>
                <p className="text-sm bg-muted p-3 rounded border font-mono">{log.exception_class}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Informações do Contexto */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Localização */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <File className="h-4 w-4" />
                Localização
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {log.file && (
                <div>
                  <p className="text-sm font-medium">Arquivo</p>
                  <p className="text-sm bg-muted p-2 rounded font-mono break-all">{log.file}</p>
                </div>
              )}
              {log.line && (
                <div>
                  <p className="text-sm font-medium">Linha</p>
                  <p className="text-sm bg-muted p-2 rounded">{log.line}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Informações da Requisição */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-4 w-4" />
                Requisição
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {log.url && (
                <div>
                  <p className="text-sm font-medium">URL</p>
                  <p className="text-sm bg-muted p-2 rounded break-all">{log.url}</p>
                </div>
              )}
              {log.method && (
                <div>
                  <p className="text-sm font-medium">Método HTTP</p>
                  <Badge variant="outline">{log.method}</Badge>
                </div>
              )}
              {log.ip_address && (
                <div>
                  <p className="text-sm font-medium">Endereço IP</p>
                  <p className="text-sm bg-muted p-2 rounded">{log.ip_address}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Informações do Usuário */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-4 w-4" />
                Usuário
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {log.user ? (
                <>
                  <div>
                    <p className="text-sm font-medium">Nome</p>
                    <p className="text-sm bg-muted p-2 rounded">{log.user.name}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Email</p>
                    <p className="text-sm bg-muted p-2 rounded">{log.user.email}</p>
                  </div>
                </>
              ) : (
                <p className="text-sm text-muted-foreground">Usuário não identificado</p>
              )}
            </CardContent>
          </Card>

          {/* Informações Temporais */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Timestamp
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div>
                <p className="text-sm font-medium">Data e Hora</p>
                <p className="text-sm bg-muted p-2 rounded">{formatDate(log.occurred_at)}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Stack Trace */}
        {log.stack_trace && (
          <Card>
            <CardHeader>
              <CardTitle>Stack Trace</CardTitle>
              <CardDescription>Rastreamento completo da pilha de execução</CardDescription>
            </CardHeader>
            <CardContent>
              <pre className="text-xs bg-muted p-4 rounded border overflow-x-auto whitespace-pre-wrap">
                {log.stack_trace}
              </pre>
            </CardContent>
          </Card>
        )}

        {/* Dados da Requisição */}
        {log.request_data && Object.keys(log.request_data).length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Dados da Requisição</CardTitle>
              <CardDescription>Dados enviados na requisição (campos sensíveis filtrados)</CardDescription>
            </CardHeader>
            <CardContent>
              <pre className="text-xs bg-muted p-4 rounded border overflow-x-auto">
                {JSON.stringify(log.request_data, null, 2)}
              </pre>
            </CardContent>
          </Card>
        )}

        {/* Contexto Adicional */}
        {log.context && Object.keys(log.context).length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Contexto Adicional</CardTitle>
              <CardDescription>Informações contextuais sobre o erro</CardDescription>
            </CardHeader>
            <CardContent>
              <pre className="text-xs bg-muted p-4 rounded border overflow-x-auto">
                {JSON.stringify(log.context, null, 2)}
              </pre>
            </CardContent>
          </Card>
        )}

        {/* User Agent */}
        {log.user_agent && (
          <Card>
            <CardHeader>
              <CardTitle>User Agent</CardTitle>
              <CardDescription>Informações do navegador/cliente</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-xs bg-muted p-3 rounded border break-all">{log.user_agent}</p>
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}