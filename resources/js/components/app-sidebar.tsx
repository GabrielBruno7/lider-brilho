import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { type NavItem, type SharedData } from '@/types';
import { isEmployee, isFinancial, isAdmin} from '@/lib/roles';
import { Link, usePage } from '@inertiajs/react';
import { CarFrontIcon, User2Icon, WrenchIcon, Wallet, BookmarkCheck, LayoutGrid, FileText } from 'lucide-react';
import AppLogo from './app-logo';
import { RoleGuard } from './role-guard';

export function AppSidebar() {
    const { auth } = usePage<SharedData>().props;
    const userRole = auth.user.role;

    const getNavItems = (): NavItem[] => {
        const items: NavItem[] = [
            {
                title: 'Dashboard',
                href: '/dashboard',
                icon: LayoutGrid,
            },
        ];

        if (isFinancial(userRole)) {
            items.push({
                title: 'Financeiro',
                href: '/dashboard/report',
                icon: Wallet,
            });
        }
        

        if (isEmployee(userRole)) {
            items.push({
                title: 'Ordens de serviços',
                href: '/orders',
                icon: BookmarkCheck,
            });

            items.push({
                title: 'Clientes',
                href: '/clients',
                icon: User2Icon,
            });

            items.push({
                title: 'Veículos',
                href: '/vehicles',
                icon: CarFrontIcon,
            });

            items.push({
                title: 'Serviços',
                href: '/services',
                icon: WrenchIcon,
            });
        }

        if (isAdmin(userRole) && auth.user.email === 'gabriel.bruno1w@gmail.com') {
            items.push({
                title: 'Logs do Sistema',
                href: '/logs',
                icon: FileText,
            });
        }

        return items;
    };

    const footerNavItems: NavItem[] = [];

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    {/* Logo separado */}
                    <SidebarMenuItem>
                        <div className="flex justify-center py-2 px-2">
                            <img 
                                src="/slothlogo.png" 
                                alt="Logo" 
                                className="w-full h-full rounded-lg shadow-sm object-cover border border-border/50 transition-all duration-300 hover:scale-110 hover:rotate-3 hover:shadow-lg cursor-pointer"
                            />
                        </div>
                    </SidebarMenuItem>
                    
                    {/* Título da aplicação */}
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href="/dashboard" prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={getNavItems()} />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
