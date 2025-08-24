import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { useForm } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface Client {
    id: string;
    name: string;
}

interface Vehicle {
    id: string;
    model: string;
    plate: string;
    color: string;
    client_id: string;
}

interface Props {
    vehicle: Vehicle;
    clients: Client[];
}

export default function Edit({ vehicle, clients }: Props) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Veículos', href: '/vehicles' },
        { title: 'Editar Veículo', href: `/vehicles/${vehicle.id}/edit` },
    ];

    const { data, setData, put, processing, errors } = useForm({
        model: vehicle.model,
        plate: vehicle.plate,
        color: vehicle.color,
        client_id: vehicle.client_id,
    });

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        put(`/vehicles/${vehicle.id}`);
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Editar Veículo" />
            <div className="max-w-2xl mx-auto mt-8">
                <Card>
                    <CardHeader>
                        <CardTitle>Editar Veículo</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <Label htmlFor="model">Modelo</Label>
                                <Input
                                    id="model"
                                    type="text"
                                    placeholder="Ex: Honda Civic"
                                    value={data.model}
                                    onChange={e => setData('model', e.target.value)}
                                />
                                {errors.model && <p className="text-red-500 text-sm mt-1">{errors.model}</p>}
                            </div>

                            <div>
                                <Label htmlFor="plate">Placa</Label>
                                <Input
                                    id="plate"
                                    type="text"
                                    placeholder="ABC-1234"
                                    value={data.plate}
                                    onChange={e => setData('plate', e.target.value)}
                                />
                                {errors.plate && <p className="text-red-500 text-sm mt-1">{errors.plate}</p>}
                            </div>

                            <div>
                                <Label htmlFor="color">Cor</Label>
                                <Input
                                    id="color"
                                    type="text"
                                    placeholder="Ex: Preto"
                                    value={data.color}
                                    onChange={e => setData('color', e.target.value)}
                                />
                                {errors.color && <p className="text-red-500 text-sm mt-1">{errors.color}</p>}
                            </div>

                            <div>
                                <Label htmlFor="client_id">Cliente</Label>
                                <Select
                                    onValueChange={value => setData('client_id', value)}
                                    value={data.client_id}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Selecione um cliente" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {clients.map(client => (
                                            <SelectItem key={client.id} value={client.id}>
                                                {client.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {errors.client_id && <p className="text-red-500 text-sm mt-1">{errors.client_id}</p>}
                            </div>

                            <div className="flex justify-end gap-2 mt-6 col-span-full">
                                <Button type="submit" disabled={processing}>Salvar</Button>
                                <Link href="/vehicles">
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
