// Components
import { Form, Head } from '@inertiajs/react';
import { LoaderCircle } from 'lucide-react';

import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AuthLayout from '@/layouts/auth-layout';

export default function ForgotPassword({ status }: { status?: string }) {
    return (
        <AuthLayout title="Esqueceu a senha" description="Digite seu e-mail para receber um link de redefinição de senha">
            <Head title="Esqueceu a senha" />

            {status && (
                <div className="mb-4 p-4 text-center text-sm font-medium text-green-700 bg-green-50 border border-green-200 rounded-lg dark:bg-green-900/20 dark:text-green-400 dark:border-green-800">
                    {status}
                </div>
            )}

            <div className="space-y-6">
                <Form method="post" action={route('password.email')}>
                    {({ processing, errors }) => (
                        <>
                            <div className="grid gap-2">
                                <Label htmlFor="email" className="text-sm font-medium text-foreground">
                                    Endereço de e-mail
                                </Label>
                                <Input 
                                    id="email" 
                                    type="email" 
                                    name="email" 
                                    autoComplete="off" 
                                    autoFocus 
                                    placeholder="seu@email.com"
                                    className="h-11"
                                />

                                <InputError message={errors.email} />
                            </div>

                            <div className="my-6 flex items-center justify-start">
                                <Button className="w-full h-11 font-medium" disabled={processing}>
                                    {processing && <LoaderCircle className="h-4 w-4 animate-spin mr-2" />}
                                    {processing ? 'Enviando...' : 'Enviar link de redefinição'}
                                </Button>
                            </div>
                        </>
                    )}
                </Form>

                <div className="space-x-1 text-center text-sm text-muted-foreground">
                    <span>Ou, voltar para</span>
                    <TextLink href={route('login')} className="font-medium text-primary hover:text-primary/80">
                        fazer login
                    </TextLink>
                </div>
            </div>
        </AuthLayout>
    );
}
