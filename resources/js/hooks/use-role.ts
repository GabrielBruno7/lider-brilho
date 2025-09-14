import { usePage } from '@inertiajs/react';
import { type SharedData } from '@/types';

/**
 * Hook personalizado para verificação de roles
 */
export function useRole() {
    const { auth } = usePage<SharedData>().props;
    const userRole = auth.user.role;

    const hasAnyRole = (allowedRoles: string[]): boolean => {
        return allowedRoles.includes(userRole);
    };

    const hasRole = (role: string): boolean => {
        return userRole === role;
    };

    const isAdmin = (): boolean => {
        return userRole === 'admin';
    };

    const isFinancial = (): boolean => {
        return userRole === 'financial' || userRole === 'admin';
    };

    const isEmployee = (): boolean => {
        return userRole === 'employee'  || userRole === 'admin';
    };

    return {
        userRole,
        hasRole,
        hasAnyRole,
        isAdmin,
        isFinancial,
        isEmployee,
    };
}