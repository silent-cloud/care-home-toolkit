import '@supabase/functions-js/edge-runtime.d.ts';
import { type SupabaseContext, withSupabase } from '@supabase/server';

type EmployeeProfile = {
    first_name: string;
    last_name: string;
    email: string;
    job_title: string | null;
};

type RequestBody = Record<string, unknown>;

const uuidPattern =
    /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function jsonResponse(body: Record<string, unknown>, status = 200) {
    return Response.json(body, { status });
}

function isRecord(value: unknown): value is RequestBody {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseProfile(body: RequestBody): EmployeeProfile | string {
    const firstName =
        typeof body.firstName === 'string' ? body.firstName.trim() : '';
    const lastName =
        typeof body.lastName === 'string' ? body.lastName.trim() : '';
    const email =
        typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const jobTitle =
        typeof body.jobTitle === 'string' ? body.jobTitle.trim() : '';

    if (!firstName || firstName.length > 100) {
        return 'Enter a first name of 1 to 100 characters.';
    }
    if (!lastName || lastName.length > 100) {
        return 'Enter a last name of 1 to 100 characters.';
    }
    if (!email || email.length > 254 || !emailPattern.test(email)) {
        return 'Enter a valid email address.';
    }
    if (jobTitle.length > 100) {
        return 'Job title must be 100 characters or fewer.';
    }

    return {
        first_name: firstName,
        last_name: lastName,
        email,
        job_title: jobTitle || null,
    };
}

function isProfile(value: EmployeeProfile | string): value is EmployeeProfile {
    return typeof value !== 'string';
}

function getUserId(body: RequestBody) {
    const userId = typeof body.userId === 'string' ? body.userId.trim() : '';
    return uuidPattern.test(userId) ? userId : null;
}

async function findAnotherActiveAdmin(
    ctx: SupabaseContext,
    excludedUserId: string,
) {
    const { data: adminUsers, error: roleError } = await ctx.supabaseAdmin
        .from('user_roles')
        .select('user_id')
        .eq('is_admin', true)
        .neq('user_id', excludedUserId);

    if (roleError) {
        return { hasActiveAdmin: false, error: roleError };
    }

    const adminIds = (adminUsers ?? []).map(({ user_id }) => user_id);
    if (adminIds.length === 0) {
        return { hasActiveAdmin: false, error: null };
    }

    const { data: activeAdmin, error: employeeError } = await ctx.supabaseAdmin
        .from('employees')
        .select('user_id')
        .in('user_id', adminIds)
        .eq('is_active', true)
        .limit(1)
        .maybeSingle();

    return {
        hasActiveAdmin: Boolean(activeAdmin),
        error: employeeError,
    };
}

async function handleRequest(request: Request, ctx: SupabaseContext) {
    if (request.method !== 'POST') {
        return jsonResponse({ error: 'Method not allowed.' }, 405);
    }

    const callerId = ctx.userClaims?.id;
    if (!callerId) {
        return jsonResponse(
            { error: 'Sign in before managing employees.' },
            401,
        );
    }

    const { data: callerRole, error: roleError } = await ctx.supabase
        .from('user_roles')
        .select('is_admin')
        .eq('user_id', callerId)
        .maybeSingle();

    if (roleError) {
        console.error(
            'Could not verify employee administrator role:',
            roleError,
        );
        return jsonResponse(
            { error: 'Administrator permissions could not be verified.' },
            500,
        );
    }
    if (!callerRole?.is_admin) {
        return jsonResponse(
            { error: 'Only administrators can manage employee accounts.' },
            403,
        );
    }

    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return jsonResponse({ error: 'Request body must be valid JSON.' }, 400);
    }
    if (!isRecord(body)) {
        return jsonResponse({ error: 'Request body must be an object.' }, 400);
    }

    if (body.action === 'create') {
        const profile = parseProfile(body);
        if (!isProfile(profile)) {
            return jsonResponse({ error: profile }, 400);
        }

        const { data: inviteData, error: inviteError } =
            await ctx.supabaseAdmin.auth.admin.inviteUserByEmail(
                profile.email,
                {
                    data: {
                        first_name: profile.first_name,
                        last_name: profile.last_name,
                        job_title: profile.job_title,
                    },
                },
            );

        if (inviteError || !inviteData.user) {
            if (inviteError) {
                console.error(
                    'Could not invite employee Auth user:',
                    inviteError,
                );
            }
            return jsonResponse(
                {
                    error:
                        inviteError?.status === 422
                            ? 'An Auth account already uses this email address.'
                            : 'The employee invitation could not be sent.',
                },
                inviteError?.status === 422 ? 409 : 502,
            );
        }

        const { error: profileError } = await ctx.supabaseAdmin
            .from('employees')
            .insert({
                user_id: inviteData.user.id,
                ...profile,
                is_active: true,
            });

        if (profileError) {
            console.error(
                'Could not save invited employee profile:',
                profileError,
            );
            const { error: cleanupError } =
                await ctx.supabaseAdmin.auth.admin.deleteUser(
                    inviteData.user.id,
                );

            if (cleanupError) {
                console.error(
                    'Could not remove Auth user after profile insert failed:',
                    cleanupError,
                );
                return jsonResponse(
                    {
                        error: 'The invitation was sent, but the employee profile could not be saved or cleaned up. Contact support.',
                    },
                    500,
                );
            }

            return jsonResponse(
                {
                    error: 'The employee profile could not be saved. The invited Auth account was removed.',
                },
                500,
            );
        }

        return jsonResponse({ userId: inviteData.user.id }, 201);
    }

    if (body.action === 'update') {
        const userId = getUserId(body);
        if (!userId) {
            return jsonResponse(
                { error: 'Enter a valid employee user ID.' },
                400,
            );
        }

        const profile = parseProfile(body);
        if (!isProfile(profile)) {
            return jsonResponse({ error: profile }, 400);
        }

        const { data: employee, error: employeeError } = await ctx.supabaseAdmin
            .from('employees')
            .select('user_id')
            .eq('user_id', userId)
            .maybeSingle();

        if (employeeError) {
            console.error(
                'Could not load employee before update:',
                employeeError,
            );
            return jsonResponse(
                { error: 'The employee profile could not be loaded.' },
                500,
            );
        }
        if (!employee) {
            return jsonResponse({ error: 'Employee profile not found.' }, 404);
        }

        const { data: authData, error: authLookupError } =
            await ctx.supabaseAdmin.auth.admin.getUserById(userId);
        const authUser = authData.user;

        if (authLookupError || !authUser) {
            if (authLookupError) {
                console.error(
                    'Could not load employee Auth user:',
                    authLookupError,
                );
            }
            return jsonResponse(
                { error: 'The linked Auth account could not be loaded.' },
                500,
            );
        }

        if (!authUser.email) {
            return jsonResponse(
                {
                    error: 'This Auth account has no email address and cannot be updated from the employee page.',
                },
                409,
            );
        }

        const previousMetadata = authUser.user_metadata ?? {};
        const nextMetadata = {
            ...previousMetadata,
            first_name: profile.first_name,
            last_name: profile.last_name,
            job_title: profile.job_title,
        };
        const { error: authUpdateError } =
            await ctx.supabaseAdmin.auth.admin.updateUserById(userId, {
                email: profile.email,
                user_metadata: nextMetadata,
            });

        if (authUpdateError) {
            console.error(
                'Could not update employee Auth user:',
                authUpdateError,
            );
            return jsonResponse(
                {
                    error:
                        authUpdateError.status === 422
                            ? 'That email address is already used by another Auth account.'
                            : 'The employee Auth account could not be updated.',
                },
                authUpdateError.status === 422 ? 409 : 502,
            );
        }

        const { data: updatedEmployee, error: profileUpdateError } =
            await ctx.supabaseAdmin
                .from('employees')
                .update(profile)
                .eq('user_id', userId)
                .select('user_id')
                .maybeSingle();

        if (profileUpdateError || !updatedEmployee) {
            if (profileUpdateError) {
                console.error(
                    'Could not save updated employee profile:',
                    profileUpdateError,
                );
            }

            const { error: rollbackError } =
                await ctx.supabaseAdmin.auth.admin.updateUserById(userId, {
                    email: authUser.email,
                    user_metadata: previousMetadata,
                });

            if (rollbackError) {
                console.error(
                    'Could not restore employee Auth data after profile update failed:',
                    rollbackError,
                );
                return jsonResponse(
                    {
                        error: 'The profile could not be saved, and the Auth account could not be restored. Contact support.',
                    },
                    500,
                );
            }

            return jsonResponse(
                {
                    error: 'The employee profile could not be saved. Auth account changes were restored.',
                },
                500,
            );
        }

        return jsonResponse({ userId });
    }

    if (body.action === 'set-active') {
        const userId = getUserId(body);
        if (!userId) {
            return jsonResponse(
                { error: 'Enter a valid employee user ID.' },
                400,
            );
        }
        if (typeof body.isActive !== 'boolean') {
            return jsonResponse(
                {
                    error: 'Employee active status must be true or false.',
                },
                400,
            );
        }
        const isActive = body.isActive;
        if (!isActive && userId === callerId) {
            return jsonResponse(
                {
                    error: 'You cannot deactivate the account you are currently using.',
                },
                409,
            );
        }

        const { data: employee, error: employeeError } = await ctx.supabaseAdmin
            .from('employees')
            .select('user_id, is_active')
            .eq('user_id', userId)
            .maybeSingle();

        if (employeeError) {
            console.error(
                'Could not load employee before changing active status:',
                employeeError,
            );
            return jsonResponse(
                { error: 'The employee profile could not be loaded.' },
                500,
            );
        }
        if (!employee) {
            return jsonResponse({ error: 'Employee profile not found.' }, 404);
        }
        if (employee.is_active === isActive) {
            return jsonResponse({ userId, isActive });
        }

        const { data: targetRole, error: targetRoleError } =
            await ctx.supabaseAdmin
                .from('user_roles')
                .select('is_admin')
                .eq('user_id', userId)
                .maybeSingle();

        if (targetRoleError) {
            console.error(
                'Could not check employee administrator role:',
                targetRoleError,
            );
            return jsonResponse(
                { error: 'The employee account role could not be checked.' },
                500,
            );
        }

        if (targetRole?.is_admin && !isActive) {
            const { hasActiveAdmin, error: otherAdminError } =
                await findAnotherActiveAdmin(ctx, userId);

            if (otherAdminError) {
                console.error(
                    'Could not check for another administrator:',
                    otherAdminError,
                );
                return jsonResponse(
                    { error: 'Administrator accounts could not be checked.' },
                    500,
                );
            }
            if (!hasActiveAdmin) {
                return jsonResponse(
                    {
                        error: 'The last active administrator cannot be deactivated.',
                    },
                    409,
                );
            }
        }

        const { error: authUpdateError } =
            await ctx.supabaseAdmin.auth.admin.updateUserById(userId, {
                ban_duration: isActive ? 'none' : '876000h',
            });

        if (authUpdateError) {
            console.error(
                'Could not update employee Auth ban status:',
                authUpdateError,
            );
            return jsonResponse(
                {
                    error: 'The employee Auth sign-in status could not be changed.',
                },
                502,
            );
        }

        const { data: updatedEmployee, error: activeUpdateError } =
            await ctx.supabaseAdmin
                .from('employees')
                .update({ is_active: isActive })
                .eq('user_id', userId)
                .select('user_id')
                .maybeSingle();

        if (activeUpdateError || !updatedEmployee) {
            if (activeUpdateError) {
                console.error(
                    'Could not update employee active status:',
                    activeUpdateError,
                );
            }

            const previousBanDuration = employee.is_active ? 'none' : '876000h';
            const { error: rollbackError } =
                await ctx.supabaseAdmin.auth.admin.updateUserById(userId, {
                    ban_duration: previousBanDuration,
                });

            if (rollbackError) {
                console.error(
                    'Could not restore employee Auth sign-in status:',
                    rollbackError,
                );
                return jsonResponse(
                    {
                        error: 'Employee status could not be saved, and the Auth sign-in status could not be restored. Contact support.',
                    },
                    500,
                );
            }

            return jsonResponse(
                {
                    error: 'Employee status could not be saved. Auth sign-in status was restored.',
                },
                500,
            );
        }

        return jsonResponse({ userId, isActive });
    }

    return jsonResponse({ error: 'Unsupported employee operation.' }, 400);
}

export default {
    fetch: withSupabase({ auth: 'user' }, handleRequest),
};
