import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { useForm } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import toast, { Toaster } from 'react-hot-toast';
import { useEffect } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Clientes', href: '/clients' },
    { title: 'Novo Cliente', href: '/clients/create' },
];

interface Props {
    flash?: { success?: string; error?: string };
}

export default function Create({ flash }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        document: '',
        phone: '',
        status: 'active',
    });

    useEffect(() => {
        if (flash?.success) toast.success(flash.success);
        if (flash?.error) toast.error(flash.error);
    }, [flash]);

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        post('/clients');
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Criar Cliente" />
            <Toaster position="top-right" />
            <div className="max-w-2xl mx-auto mt-8">
                <Card>
                    <CardHeader>
                        <CardTitle>Novo Cliente</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <Label htmlFor="name">Nome</Label>
                                <Input
                                    id="name"
                                    type="text"
                                    placeholder="João da Silva"
                                    value={data.name}
                                    onChange={e => setData('name', e.target.value)}
                                />
                                {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
                            </div>

                            <div>
                                <Label htmlFor="document">Documento</Label>
                                <Input
                                    id="document"
                                    type="text"
                                    placeholder="000.000.000-00"
                                    value={data.document}
                                    onChange={e => setData('document', e.target.value)}
                                />
                                {errors.document && <p className="text-red-500 text-sm mt-1">{errors.document}</p>}
                            </div>

                            <div>
                                <Label htmlFor="phone">Telefone</Label>
                                <Input
                                    id="phone"
                                    type="text"
                                    placeholder="(31) 99999-9999"
                                    value={data.phone}
                                    onChange={e => setData('phone', e.target.value)}
                                />
                                {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone}</p>}
                            </div>

                            <div className="flex justify-end gap-2 mt-6">
                                <Button type="submit" disabled={processing}>Salvar</Button>
                                <Link href="/clients">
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
