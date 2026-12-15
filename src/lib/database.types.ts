export type Database = {
    public: {
        Tables: {
            user_roles: {
                Row: {
                    user_id: string;
                    is_admin: boolean;
                    created_at: string;
                };
                Insert: {
                    user_id: string;
                    is_admin?: boolean;
                    created_at?: string;
                };
                Update: {
                    user_id?: string;
                    is_admin?: boolean;
                    created_at?: string;
                };
                Relationships: [];
            };
            employees: {
                Row: {
                    user_id: string;
                    first_name: string | null;
                    last_name: string | null;
                    email: string | null;
                    job_title: string | null;
                    is_active: boolean;
                    created_at: string;
                };
                Insert: {
                    user_id: string;
                    first_name?: string | null;
                    last_name?: string | null;
                    email?: string | null;
                    job_title?: string | null;
                    is_active?: boolean;
                    created_at?: string;
                };
                Update: {
                    user_id?: string;
                    first_name?: string | null;
                    last_name?: string | null;
                    email?: string | null;
                    job_title?: string | null;
                    is_active?: boolean;
                    created_at?: string;
                };
                Relationships: [];
            };
            contacts: {
                Row: {
                    id: string;
                    first_name: string;
                    last_name: string;
                    middle_name: string | null;
                    street: string | null;
                    city: string | null;
                    state: string | null;
                    zip_code: string | null;
                    created_at: string;
                };
                Insert: {
                    id?: string;
                    first_name: string;
                    last_name: string;
                    middle_name?: string | null;
                    street?: string | null;
                    city?: string | null;
                    state?: string | null;
                    zip_code?: string | null;
                    created_at?: string;
                };
                Update: {
                    id?: string;
                    first_name?: string;
                    last_name?: string;
                    middle_name?: string | null;
                    street?: string | null;
                    city?: string | null;
                    state?: string | null;
                    zip_code?: string | null;
                    created_at?: string;
                };
                Relationships: [];
            };
            residents: {
                Row: {
                    id: string;
                    first_name: string;
                    last_name: string;
                    middle_name: string | null;
                    middle_initial: string | null;
                    care_start_date: string | null;
                    care_end_date: string | null;
                    memo: string | null;
                    contact_id: string;
                    created_at: string;
                };
                Insert: {
                    id?: string;
                    first_name: string;
                    last_name: string;
                    middle_name?: string | null;
                    middle_initial?: string | null;
                    care_start_date?: string | null;
                    care_end_date?: string | null;
                    memo?: string | null;
                    contact_id: string;
                    created_at?: string;
                };
                Update: {
                    id?: string;
                    first_name?: string;
                    last_name?: string;
                    middle_name?: string | null;
                    middle_initial?: string | null;
                    care_start_date?: string | null;
                    care_end_date?: string | null;
                    memo?: string | null;
                    contact_id?: string;
                    created_at?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: 'residents_contact_id_fkey';
                        columns: ['contact_id'];
                        isOneToOne: false;
                        referencedRelation: 'contacts';
                        referencedColumns: ['id'];
                    },
                ];
            };
            emails: {
                Row: {
                    id: string;
                    contact_id: string;
                    email: string;
                };
                Insert: {
                    id?: string;
                    contact_id: string;
                    email: string;
                };
                Update: {
                    id?: string;
                    contact_id?: string;
                    email?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: 'emails_contact_id_fkey';
                        columns: ['contact_id'];
                        isOneToOne: false;
                        referencedRelation: 'contacts';
                        referencedColumns: ['id'];
                    },
                ];
            };
            phone_numbers: {
                Row: {
                    id: string;
                    contact_id: string;
                    phone_number: string;
                    type: string;
                };
                Insert: {
                    id?: string;
                    contact_id: string;
                    phone_number: string;
                    type: string;
                };
                Update: {
                    id?: string;
                    contact_id?: string;
                    phone_number?: string;
                    type?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: 'phone_numbers_contact_id_fkey';
                        columns: ['contact_id'];
                        isOneToOne: false;
                        referencedRelation: 'contacts';
                        referencedColumns: ['id'];
                    },
                ];
            };
        };
        Views: Record<string, never>;
        Functions: Record<string, never>;
        Enums: Record<string, never>;
        CompositeTypes: Record<string, never>;
    };
};
