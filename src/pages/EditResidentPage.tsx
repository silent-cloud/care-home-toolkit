import { useEffect, useState } from 'react';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { Alert, Button, Card, Layout, Spin, Typography, message } from 'antd';
import type { QueryData } from '@supabase/supabase-js';
import { useNavigate, useParams } from 'react-router';
import AppSidebar from '../components/AppSidebar';
import ResidentForm, {
    type ResidentFormValues,
} from '../components/ResidentForm';
import { supabase } from '../lib/supabase';

const { Content, Header } = Layout;
const { Title, Text } = Typography;

function getResidentQuery(residentId: string) {
    return supabase
        .from('residents')
        .select(
            `
                id,
                first_name,
                last_name,
                middle_name,
                care_start_date,
                care_end_date,
                memo,
                contact:contacts!residents_contact_id_fkey (
                    id,
                    first_name,
                    last_name,
                    middle_name,
                    street,
                    city,
                    state,
                    zip_code,
                    emails ( id, email ),
                    phone_numbers ( id, phone_number, type )
                )
            `,
        )
        .eq('id', residentId)
        .maybeSingle();
}

type ResidentRecord = QueryData<ReturnType<typeof getResidentQuery>>;

function EditResidentPage() {
    const navigate = useNavigate();
    const { residentId } = useParams();
    const [activeNav, setActiveNav] = useState('residents');
    const [resident, setResident] = useState<ResidentRecord | null>(null);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        let isCurrent = true;

        const loadResident = async () => {
            if (!residentId) {
                setLoadError(
                    'We could not load this resident. Please return to the Residents page and try again.',
                );
                setIsLoading(false);
                return;
            }

            setIsLoading(true);
            setLoadError(null);

            try {
                const { data, error } = await getResidentQuery(residentId);

                if (error) {
                    if (isCurrent) {
                        setLoadError(
                            'We could not load this resident. Please try again or contact support.',
                        );
                    }
                    return;
                }

                if (!data) {
                    if (isCurrent) {
                        setLoadError(
                            'We could not find this resident. Please return to the Residents page and try again.',
                        );
                    }
                    return;
                }

                if (!data.contact) {
                    if (isCurrent) {
                        setLoadError(
                            'We could not load this resident’s contact details. Please try again or contact support.',
                        );
                    }
                    return;
                }

                if (isCurrent) {
                    setResident(data);
                }
            } catch {
                if (isCurrent) {
                    setLoadError(
                        'We could not load this resident. Please try again or contact support.',
                    );
                }
            } finally {
                if (isCurrent) {
                    setIsLoading(false);
                }
            }
        };

        void loadResident();

        return () => {
            isCurrent = false;
        };
    }, [residentId]);

    const handleSubmit = async (values: ResidentFormValues) => {
        if (!resident?.contact) {
            setSubmitError('The resident and associated contact are required.');
            return;
        }

        setSubmitError(null);
        setIsSubmitting(true);
        let changesApplied = false;

        const reportFailure = () => {
            setSubmitError(
                changesApplied
                    ? 'Some changes may already have been saved. Review the resident details before trying again.'
                    : 'We could not update this resident. Please try again or contact support.',
            );
        };

        try {
            const { data: updatedResident, error: residentError } =
                await supabase
                    .from('residents')
                    .update({
                        first_name: values.residentFirstName.trim(),
                        last_name: values.residentLastName.trim(),
                        middle_name: values.residentMiddleName?.trim() || null,
                        care_start_date: values.careStartDate?.trim() || null,
                        care_end_date: values.careEndDate?.trim() || null,
                        memo: values.memo?.trim() || null,
                    })
                    .eq('id', resident.id)
                    .select('id')
                    .maybeSingle();

            if (residentError) {
                reportFailure();
                return;
            }
            if (!updatedResident) {
                reportFailure();
                return;
            }
            changesApplied = true;

            const contact = resident.contact;
            const { data: updatedContact, error: contactError } = await supabase
                .from('contacts')
                .update({
                    first_name: values.contactFirstName.trim(),
                    last_name: values.contactLastName.trim(),
                    middle_name: values.contactMiddleName?.trim() || null,
                    street: values.street?.trim() || null,
                    city: values.city?.trim() || null,
                    state: values.state?.trim() || null,
                    zip_code: values.zipCode?.trim() || null,
                })
                .eq('id', contact.id)
                .select('id')
                .maybeSingle();

            if (contactError) {
                reportFailure();
                return;
            }
            if (!updatedContact) {
                reportFailure();
                return;
            }
            changesApplied = true;

            const email = values.email?.trim() ?? '';
            const primaryEmail = contact.emails[0];
            if (email && primaryEmail) {
                const { data, error } = await supabase
                    .from('emails')
                    .update({ email })
                    .eq('id', primaryEmail.id)
                    .select('id')
                    .maybeSingle();

                if (error) {
                    reportFailure();
                    return;
                }
                if (!data) {
                    reportFailure();
                    return;
                }
                changesApplied = true;
            } else if (email) {
                const { error } = await supabase
                    .from('emails')
                    .insert({ contact_id: contact.id, email });

                if (error) {
                    reportFailure();
                    return;
                }
                changesApplied = true;
            } else if (primaryEmail) {
                const { data, error } = await supabase
                    .from('emails')
                    .delete()
                    .eq('id', primaryEmail.id)
                    .select('id')
                    .maybeSingle();

                if (error) {
                    reportFailure();
                    return;
                }
                if (!data) {
                    reportFailure();
                    return;
                }
                changesApplied = true;
            }

            const phoneNumber = values.phoneNumber?.trim() ?? '';
            const primaryPhone = contact.phone_numbers[0];
            if (phoneNumber && primaryPhone) {
                const { data, error } = await supabase
                    .from('phone_numbers')
                    .update({
                        phone_number: phoneNumber,
                        type: values.phoneType || 'mobile',
                    })
                    .eq('id', primaryPhone.id)
                    .select('id')
                    .maybeSingle();

                if (error) {
                    reportFailure();
                    return;
                }
                if (!data) {
                    reportFailure();
                    return;
                }
                changesApplied = true;
            } else if (phoneNumber) {
                const { error } = await supabase.from('phone_numbers').insert({
                    contact_id: contact.id,
                    phone_number: phoneNumber,
                    type: values.phoneType || 'mobile',
                });

                if (error) {
                    reportFailure();
                    return;
                }
                changesApplied = true;
            } else if (primaryPhone) {
                const { data, error } = await supabase
                    .from('phone_numbers')
                    .delete()
                    .eq('id', primaryPhone.id)
                    .select('id')
                    .maybeSingle();

                if (error) {
                    reportFailure();
                    return;
                }
                if (!data) {
                    reportFailure();
                    return;
                }
                changesApplied = true;
            }

            message.success('Resident updated.');
            navigate('/residents');
        } catch {
            setSubmitError(
                changesApplied
                    ? 'Some changes may already have been saved. Review the resident details before trying again.'
                    : 'We could not update this resident. Please try again or contact support.',
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    const contact = resident?.contact;
    const initialValues: Partial<ResidentFormValues> | undefined =
        resident && contact
            ? {
                  residentFirstName: resident.first_name,
                  residentLastName: resident.last_name,
                  residentMiddleName: resident.middle_name ?? '',
                  careStartDate: resident.care_start_date ?? '',
                  careEndDate: resident.care_end_date ?? '',
                  memo: resident.memo ?? '',
                  contactFirstName: contact.first_name,
                  contactLastName: contact.last_name,
                  contactMiddleName: contact.middle_name ?? '',
                  street: contact.street ?? '',
                  city: contact.city ?? '',
                  state: contact.state ?? '',
                  zipCode: contact.zip_code ?? '',
                  email: contact.emails[0]?.email ?? '',
                  phoneNumber: contact.phone_numbers[0]?.phone_number ?? '',
                  phoneType: contact.phone_numbers[0]?.type ?? 'mobile',
              }
            : undefined;
    const extraMethods = contact
        ? [
              contact.emails.length > 1 &&
                  `${contact.emails.length - 1} additional email(s)`,
              contact.phone_numbers.length > 1 &&
                  `${contact.phone_numbers.length - 1} additional phone number(s)`,
          ]
              .filter(Boolean)
              .join(' and ')
        : '';
    const additionalMethodsNotice = extraMethods
        ? `Only the first email and phone number are editable here. ${extraMethods} remain unchanged.`
        : undefined;

    return (
        <Layout className="app-shell">
            <AppSidebar activeKey={activeNav} onSelect={setActiveNav} />

            <Layout className="workspace">
                <Header className="topbar">
                    <div>
                        <Text className="eyebrow">Care home directory</Text>
                        <Title level={2}>Edit resident</Title>
                    </div>
                    <Button
                        icon={<ArrowLeftOutlined />}
                        onClick={() => navigate('/residents')}
                    >
                        Back to residents
                    </Button>
                </Header>

                <Content className="dashboard residents-page">
                    {isLoading ? (
                        <Card
                            className="residents-panel resident-form-card"
                            title={<Title level={4}>Loading resident</Title>}
                            variant="borderless"
                        >
                            <div className="empty-state">
                                <Spin />
                            </div>
                        </Card>
                    ) : loadError ? (
                        <Card
                            className="residents-panel resident-form-card"
                            title={<Title level={4}>Resident details</Title>}
                            variant="borderless"
                        >
                            <div className="resident-form-content">
                                <Alert
                                    type="error"
                                    showIcon
                                    title="Resident could not be loaded"
                                    description={loadError}
                                    className="resident-form-notice"
                                />
                            </div>
                        </Card>
                    ) : (
                        <ResidentForm
                            mode="edit"
                            title="Resident details"
                            description="Update resident, contact, and contact methods"
                            submitLabel="Save changes"
                            initialValues={initialValues}
                            submitError={submitError}
                            isSubmitting={isSubmitting}
                            additionalMethodsNotice={additionalMethodsNotice}
                            onSubmit={handleSubmit}
                            onCancel={() => navigate('/residents')}
                            onValuesChange={() => setSubmitError(null)}
                        />
                    )}
                </Content>
            </Layout>
        </Layout>
    );
}

export default EditResidentPage;
