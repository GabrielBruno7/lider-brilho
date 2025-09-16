import { useCallback, useEffect, useState } from 'react';
import { router, usePage } from '@inertiajs/react';

export type Appearance = 'light' | 'dark' | 'system';

const prefersDark = () => {
    if (typeof window === 'undefined') {
        return false;
    }

    return window.matchMedia('(prefers-color-scheme: dark)').matches;
};

const applyTheme = (appearance: Appearance) => {
    const isDark = appearance === 'dark' || (appearance === 'system' && prefersDark());

    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
};

const mediaQuery = () => {
    if (typeof window === 'undefined') {
        return null;
    }

    return window.matchMedia('(prefers-color-scheme: dark)');
};

const handleSystemThemeChange = (userTheme: Appearance) => {
    if (userTheme === 'system') {
        applyTheme(userTheme);
    }
};

export function initializeTheme(userTheme: Appearance = 'system') {
    applyTheme(userTheme);

    // Add the event listener for system theme changes...
    const mediaQueryObj = mediaQuery();
    if (mediaQueryObj && userTheme === 'system') {
        const handler = () => handleSystemThemeChange(userTheme);
        mediaQueryObj.addEventListener('change', handler);
    }
}

export function useAppearance() {
    const { auth } = usePage<{ auth: { user: { id?: number; theme_preference?: Appearance } | null } }>().props;
    const userTheme = auth.user?.theme_preference || 'system';
    const [appearance, setAppearance] = useState<Appearance>(userTheme);

    const updateAppearance = useCallback((mode: Appearance) => {
        setAppearance(mode);
        applyTheme(mode);

        // Send to backend
        router.patch('/theme', 
            { theme: mode }, 
            { 
                preserveState: true,
                preserveScroll: true,
                only: ['auth'],
            }
        );
    }, []);

    // Initialize theme on mount and when user changes
    useEffect(() => {
        const currentUserTheme = auth.user?.theme_preference || 'system';
        console.log('Theme changed for user:', auth.user?.id, 'theme:', currentUserTheme);
        setAppearance(currentUserTheme);
        applyTheme(currentUserTheme);

        const mediaQueryObj = mediaQuery();
        if (mediaQueryObj && currentUserTheme === 'system') {
            const handler = () => handleSystemThemeChange(currentUserTheme);
            mediaQueryObj.addEventListener('change', handler);
            
            return () => mediaQueryObj.removeEventListener('change', handler);
        }
    }, [auth.user?.theme_preference, auth.user?.id]); // Add user ID to deps

    return { appearance, updateAppearance } as const;
}
