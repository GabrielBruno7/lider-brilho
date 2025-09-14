
export type UserRole = 'admin' | 'financial' | 'employee';

export const hasRole = (userRole: UserRole, allowedRoles: UserRole[]): boolean => {
    return allowedRoles.includes(userRole);
};

export const isAdmin = (userRole: UserRole): boolean => userRole === 'admin';

export const isFinancial = (userRole: UserRole): boolean => userRole === 'financial' || userRole === 'admin';

export const isEmployee = (userRole: UserRole): boolean => userRole === 'employee' || userRole === 'admin';
