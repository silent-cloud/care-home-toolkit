import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState,
    type PropsWithChildren,
} from 'react';
import type { User } from '@supabase/supabase-js';
import type { Database } from '../lib/database.types';
import { supabase } from '../lib/supabase';

type EmployeeProfile = Pick<
    Database['public']['Tables']['employees']['Row'],
    'first_name' | 'last_name' | 'email' | 'job_title'
>;

type AdminContextValue = {
    user: User | null;
    employee: EmployeeProfile | null;
    displayName: string;
    initials: string;
    roleLabel: string;
    isAdmin: boolean;
    isLoading: boolean;
    error: string | null;
    refresh: () => Promise<void>;
    signOut: () => Promise<void>;
};

const AdminContext = createContext<AdminContextValue | null>(null);

export function AdminProvider({ children }: PropsWithChildren) {
    const [authUserId, setAuthUserId] = useState<string | null>(null);
    const [hasInitializedAuth, setHasInitializedAuth] = useState(false);
    const [user, setUser] = useState<User | null>(null);
    const [employee, setEmployee] = useState<EmployeeProfile | null>(null);
    const [isAdmin, setIsAdmin] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const authUserIdRef = useRef<string | null>(null);
    const loadIdRef = useRef(0);

    const refresh = useCallback(async () => {
        const loadId = ++loadIdRef.current;
        const isCurrentLoad = () => loadIdRef.current === loadId;
        setIsLoading(true);
        setError(null);

        try {
            const {
                data: { user: verifiedUser },
                error: authError,
            } = await supabase.auth.getUser();

            if (authError) {
                throw authError;
            }

            if (!isCurrentLoad()) {
                return;
            }

            if (
                !verifiedUser ||
                (authUserId && verifiedUser.id !== authUserId)
            ) {
                if (isCurrentLoad()) {
                    setUser(null);
                    setEmployee(null);
                    setIsAdmin(false);
                }
                return;
            }

            setUser(verifiedUser);

            const [employeeResult, roleResult] = await Promise.all([
                supabase
                    .from('employees')
                    .select('first_name, last_name, email, job_title')
                    .eq('user_id', verifiedUser.id)
                    .maybeSingle(),
                supabase
                    .from('user_roles')
                    .select('is_admin')
                    .eq('user_id', verifiedUser.id)
                    .maybeSingle(),
            ]);

            if (employeeResult.error) {
                throw employeeResult.error;
            }
            if (roleResult.error) {
                throw roleResult.error;
            }
            if (!isCurrentLoad()) {
                return;
            }

            setEmployee(employeeResult.data);
            setIsAdmin(roleResult.data?.is_admin === true);
        } catch (loadError) {
            console.error(
                'Could not load signed-in employee details:',
                loadError,
            );
            if (isCurrentLoad()) {
                setEmployee(null);
                setIsAdmin(false);
                setError(
                    'Account details could not be loaded. Please try again or contact support.',
                );
            }
        } finally {
            if (isCurrentLoad()) {
                setIsLoading(false);
            }
        }
    }, [authUserId]);

    useEffect(() => {
        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            setHasInitializedAuth(true);
            const nextUserId = session?.user.id ?? null;
            if (nextUserId === authUserIdRef.current) {
                return;
            }

            authUserIdRef.current = nextUserId;
            loadIdRef.current += 1;
            setAuthUserId(nextUserId);
            setUser(null);
            setEmployee(null);
            setIsAdmin(false);
            setError(null);

            if (nextUserId) {
                setIsLoading(true);
                return;
            }

            setUser(null);
            setEmployee(null);
            setIsAdmin(false);
            setError(null);
            setIsLoading(false);
        });

        return () => subscription.unsubscribe();
    }, []);

    useEffect(() => {
        if (!hasInitializedAuth) {
            return;
        }

        if (!authUserId) {
            setUser(null);
            setEmployee(null);
            setIsAdmin(false);
            setError(null);
            setIsLoading(false);
            return;
        }

        void refresh();
        return () => {
            loadIdRef.current += 1;
        };
    }, [authUserId, hasInitializedAuth, refresh]);

    const signOut = useCallback(async () => {
        const { error: signOutError } = await supabase.auth.signOut();
        if (signOutError) {
            throw signOutError;
        }
    }, []);

    const displayName =
        [employee?.first_name, employee?.last_name].filter(Boolean).join(' ') ||
        user?.email ||
        'Care team member';
    const initials =
        [employee?.first_name?.[0], employee?.last_name?.[0]]
            .filter(Boolean)
            .join('')
            .toUpperCase() ||
        user?.email?.[0]?.toUpperCase() ||
        'U';
    const roleLabel = isAdmin
        ? 'Administrator'
        : employee?.job_title || 'Care team member';

    const value = useMemo(
        () => ({
            user,
            employee,
            displayName,
            initials,
            roleLabel,
            isAdmin,
            isLoading,
            error,
            refresh,
            signOut,
        }),
        [
            user,
            employee,
            displayName,
            initials,
            roleLabel,
            isAdmin,
            isLoading,
            error,
            refresh,
            signOut,
        ],
    );

    return (
        <AdminContext.Provider value={value}>{children}</AdminContext.Provider>
    );
}

export function useAdminContext() {
    const context = useContext(AdminContext);
    if (!context) {
        throw new Error(
            'useAdminContext must be used within an AdminProvider.',
        );
    }

    return context;
}
