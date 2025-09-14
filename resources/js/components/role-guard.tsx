import { ReactNode } from 'react';
import { useRole } from '@/hooks/use-role';

interface RoleGuardProps {
    children: ReactNode;
    allowedRoles?: string[];
    role?: string;
    adminOnly?: boolean;
    financialOnly?: boolean;
    staffOnly?: boolean;
    managerOnly?: boolean;
    fallback?: ReactNode;
    employeeOnly?: boolean;
}

export function RoleGuard({
    children,
    allowedRoles,
    role,
    adminOnly,
    financialOnly,
    fallback = null,
    employeeOnly,
}: RoleGuardProps) {
    const { hasRole, hasAnyRole, isAdmin, isFinancial, isEmployee } = useRole();

    let hasPermission = false;

    if (adminOnly) {
        hasPermission = isAdmin();
    } else if (role) {
        hasPermission = hasRole(role);
    } else if (financialOnly) {
        hasPermission = isFinancial();
    } else if (employeeOnly) {
        hasPermission = isEmployee();
    } else if (allowedRoles && allowedRoles.length > 0) {
        hasPermission = hasAnyRole(allowedRoles);
    } else {
        hasPermission = true;
    }

    return hasPermission ? <>{children}</> : <>{fallback}</>;
}