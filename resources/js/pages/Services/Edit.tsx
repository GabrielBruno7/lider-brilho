import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { useForm } from '@inertiajs/react';
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

interface Service {
    id: string;
    name: string;
    description?: string;
    price: number;
}

interface Props {
    service: Service;
}

export default function Edit({ service }: Props) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Serviços', href: '/services' },
        { title: 'Editar Serviço', href: `/services/${service.id}/edit` },
    ];

    const { data, setData, put, processing, errors } = useForm({
        name: service.name,
        description: service.description || '',
        price: service.price,
    });

    const [formattedPrice, setFormattedPrice] = useState(
        service.price
            ? Number(service.price).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
            : ''
    );

    function handlePriceChange(value: string) {
        const numericValue = parseFloat(value.replace(/\D/g, '')) / 100;
        if (!isNaN(numericValue)) {
            setData('price', numericValue); // número puro
            setFormattedPrice(numericValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }));
        } else {
            setData('price', 0);
            setFormattedPrice('');
        }
    }

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        put(`/services/${service.id}`, {
            name: data.name,
            description: data.description,
            price: data.price,
        });
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Editar Serviço" />
            <div className="max-w-2xl mx-auto mt-8 ">
                <Card>
                    <CardHeader>
                        <CardTitle>Editar Serviço</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <Label htmlFor="name">Nome</Label>
                                <Input
                                    id="name"
                                    type="text"
                                    value={data.name}
                                    onChange={e => setData('name', e.target.value)}
                                />
                                {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
                            </div>

                            <div>
                                <Label htmlFor="description">Descrição</Label>
                                <Input
                                    id="description"
                                    type="text"
                                    value={data.description}
                                    onChange={e => setData('description', e.target.value)}
                                />
                                {errors.description && <p className="text-red-500 text-sm mt-1">{errors.description}</p>}
                            </div>

                            <div>
                                <Label htmlFor="price">Preço</Label>
                                <Input
                                    id="price"
                                    type="text"
                                    placeholder="R$ 0,00"
                                    value={formattedPrice}
                                    onChange={e => handlePriceChange(e.target.value)}
                                />
                                {errors.price && <p className="text-red-500 text-sm mt-1">{errors.price}</p>}
                            </div>

                            <div className="flex justify-end gap-2 mt-6 col-span-full">
                                <Button type="submit" disabled={processing}>Salvar</Button>
                                <Link href="/services">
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
