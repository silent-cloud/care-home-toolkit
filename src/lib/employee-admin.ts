import { FunctionsHttpError } from '@supabase/supabase-js';
import { supabase } from './supabase';

type EmployeeProfileInput = {
    firstName: string;
    lastName: string;
    email: string;
    jobTitle?: string;
};

type EmployeeAdminInput =
    | ({ action: 'create' } & EmployeeProfileInput)
    | ({ action: 'update'; userId: string } & EmployeeProfileInput)
    | { action: 'set-active'; userId: string; isActive: boolean };

type EmployeeAdminResponse = {
    userId: string;
};

export async function manageEmployee(
    input: EmployeeAdminInput,
): Promise<{ data: EmployeeAdminResponse | null; error: string | null }> {
    const { data, error } =
        await supabase.functions.invoke<EmployeeAdminResponse>(
            'manage-employees',
            { body: input },
        );

    if (!error) {
        return { data, error: null };
    }

    if (error instanceof FunctionsHttpError) {
        const response = (await error.context.json()) as {
            error?: unknown;
        };
        if (typeof response.error === 'string') {
            return { data: null, error: response.error };
        }
    }

    console.error('Employee administration request failed:', error);
    return {
        data: null,
        error: 'The employee account request failed. Please try again or contact support.',
    };
}
