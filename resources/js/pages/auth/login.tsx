import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, Head, useForm } from '@inertiajs/react';
import { LoaderCircle, Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';

interface LoginProps {
    status?: string;
    canResetPassword: boolean;
}

export default function Login({ status, canResetPassword }: LoginProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        // Delay artificial de 2.5 segundos
        setTimeout(() => {
            post(route('login'), {
                onFinish: () => setIsSubmitting(false),
            });
        }, 2500);
    };

    const isLoading = isSubmitting || processing;

    return (
        <div className="min-h-screen bg-gradient-to-br from-background to-muted/20 flex items-center justify-center p-6">
            <Head title="Entrar" />
            
            <div className="w-full max-w-md space-y-8">
                <div className="text-center space-y-4">
                    <div className="flex justify-center p-4 rounded-2xl">
                        <div className="relative">
                            <img 
                                src="/slothlogo.png" 
                                alt="Logo" 
                                className="h-16 w-46 rounded object-cover transition-all duration-300 hover:scale-110 hover:rotate-3 cursor-pointer"
                            />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <h1 className="text-2xl font-bold tracking-tight">Bem-vindo de volta</h1>
                        <p className="text-muted-foreground text-sm">Entre com suas credenciais para continuar</p>
                    </div>
                </div>

                {/* Login Card */}
                <Card className="border-border/50 shadow-lg">
                    <CardHeader className="space-y-1 pb-4">
                        <CardTitle className="text-xl font-semibold text-center">Faça login</CardTitle>
                        <CardDescription className="text-center">
                            Digite suas credenciais abaixo para acessar sua conta
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            {/* Email Field */}
                            <div className="space-y-2">
                                <Label htmlFor="email" className="text-sm font-medium">
                                    E-mail
                                </Label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        id="email"
                                        type="email"
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        required
                                        autoFocus
                                        tabIndex={1}
                                        autoComplete="email"
                                        placeholder="seu@email.com"
                                        className="pl-10 h-11"
                                        disabled={isLoading}
                                    />
                                </div>
                                <InputError message={errors.email} />
                            </div>

                            {/* Password Field */}
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="password" className="text-sm font-medium">
                                        Senha
                                    </Label>
                                    {canResetPassword && (
                                        <TextLink 
                                            href={route('password.request')} 
                                            className="text-xs text-primary hover:text-primary/80 transition-colors" 
                                            tabIndex={5}
                                        >
                                            Esqueceu a senha?
                                        </TextLink>
                                    )}
                                </div>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        id="password"
                                        type={showPassword ? "text" : "password"}
                                        value={data.password}
                                        onChange={(e) => setData('password', e.target.value)}
                                        required
                                        tabIndex={2}
                                        autoComplete="current-password"
                                        placeholder="Digite sua senha"
                                        className="pl-10 pr-10 h-11"
                                        disabled={isLoading}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                                        disabled={isLoading}
                                        tabIndex={-1}
                                    >
                                        {showPassword ? (
                                            <EyeOff className="h-4 w-4" />
                                        ) : (
                                            <Eye className="h-4 w-4" />
                                        )}
                                    </button>
                                </div>
                                <InputError message={errors.password} />
                            </div>

                            {/* Remember Me */}
                            <div className="flex items-center space-x-2 pt-2">
                                <Checkbox 
                                    id="remember" 
                                    checked={data.remember}
                                    onCheckedChange={(checked) => setData('remember', checked as boolean)}
                                    tabIndex={3} 
                                    disabled={isLoading} 
                                />
                                <Label htmlFor="remember" className="text-sm text-muted-foreground cursor-pointer">
                                    Lembrar de mim
                                </Label>
                            </div>

                            {/* Submit Button */}
                            <Button 
                                type="submit" 
                                className="w-full h-11 font-medium mt-6 transition-all duration-200" 
                                tabIndex={4} 
                                disabled={isLoading}
                            >
                                {isLoading && <LoaderCircle className="h-4 w-4 animate-spin mr-2" />}
                                {isLoading ? 'Entrando...' : 'Entrar'}
                            </Button>

                            {/* Register Link */}
                            <div className="text-center text-sm text-muted-foreground pt-4 border-t border-border/50">
                                Não tem uma conta?{' '}
                                <TextLink 
                                    href={route('register')} 
                                    tabIndex={5} 
                                    className="font-medium text-primary hover:text-primary/80 transition-colors"
                                >
                                    Criar conta
                                </TextLink>
                            </div>
                        </form>
                    </CardContent>
                </Card>

                {/* Status Message */}
                {status && (
                    <Card className="border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-900/20">
                        <CardContent className="pt-6">
                            <p className="text-center text-sm font-medium text-green-700 dark:text-green-400">
                                {status}
                            </p>
                        </CardContent>
                    </Card>
                )}
            </div>
        </div>
    );
}
