import { useState } from 'react';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { Button, Layout, message, Typography } from 'antd';
import { useNavigate } from 'react-router';
import AppSidebar from '../components/AppSidebar';
import ResidentForm, {
    type ResidentFormValues,
} from '../components/ResidentForm';
import { supabase } from '../lib/supabase';

const { Content, Header } = Layout;
const { Title, Text } = Typography;

const optionalValue = (value?: string) => value?.trim() || null;

function NewResidentPage() {
    const navigate = useNavigate();
    const [activeNav, setActiveNav] = useState('residents');
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (values: ResidentFormValues) => {
        setSubmitError(null);
        setIsSubmitting(true);

        const contactId = crypto.randomUUID();
        let contactSaved = false;

        try {
            const { error: contactError } = await supabase
                .from('contacts')
                .insert({
                    id: contactId,
                    first_name: values.contactFirstName.trim(),
                    last_name: values.contactLastName.trim(),
                    middle_name: optionalValue(values.contactMiddleName),
                    street: optionalValue(values.street),
                    city: optionalValue(values.city),
                    state: optionalValue(values.state),
                    zip_code: optionalValue(values.zipCode),
                });

            if (contactError) {
                setSubmitError(
                    'We could not save the resident. Please try again or contact support.',
                );
                return;
            }
            contactSaved = true;

            const { error: residentError } = await supabase
                .from('residents')
                .insert({
                    first_name: values.residentFirstName.trim(),
                    last_name: values.residentLastName.trim(),
                    middle_name: optionalValue(values.residentMiddleName),
                    care_start_date: optionalValue(values.careStartDate),
                    care_end_date: optionalValue(values.careEndDate),
                    memo: optionalValue(values.memo),
                    contact_id: contactId,
                });

            if (residentError) {
                setSubmitError(
                    'The resident could not be added completely. Some information may already have been saved. Check the Residents page before trying again.',
                );
                return;
            }
            const email = values.email?.trim();
            if (email) {
                const { error: emailError } = await supabase
                    .from('emails')
                    .insert({ contact_id: contactId, email });

                if (emailError) {
                    setSubmitError(
                        'Resident details were saved, but we could not add the email. Check the resident details before trying again.',
                    );
                    return;
                }
            }

            const phoneNumber = values.phoneNumber?.trim();
            if (phoneNumber) {
                const { error: phoneError } = await supabase
                    .from('phone_numbers')
                    .insert({
                        contact_id: contactId,
                        phone_number: phoneNumber,
                        type: values.phoneType || 'mobile',
                    });

                if (phoneError) {
                    setSubmitError(
                        'Resident details were saved, but we could not add the phone number. Check the resident details before trying again.',
                    );
                    return;
                }
            }

            message.success('Resident added.');
            navigate('/residents');
        } catch {
            setSubmitError(
                contactSaved
                    ? 'Some information may already have been saved. Check the Residents page before trying again.'
                    : 'We could not save the resident. Please try again or contact support.',
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Layout className="app-shell">
            <AppSidebar activeKey={activeNav} onSelect={setActiveNav} />

            <Layout className="workspace">
                <Header className="topbar">
                    <div>
                        <Text className="eyebrow">Care home directory</Text>
                        <Title level={2}>Add resident</Title>
                    </div>
                    <Button
                        icon={<ArrowLeftOutlined />}
                        onClick={() => navigate('/residents')}
                    >
                        Back to residents
                    </Button>
                </Header>

                <Content className="dashboard residents-page">
                    <ResidentForm
                        mode="create"
                        title="Resident details"
                        description="Add resident, contact, and contact methods"
                        submitLabel="Save resident"
                        submitError={submitError}
                        isSubmitting={isSubmitting}
                        onSubmit={handleSubmit}
                        onCancel={() => navigate('/residents')}
                        onValuesChange={() => setSubmitError(null)}
                    />
                </Content>
            </Layout>
        </Layout>
    );
}

export default NewResidentPage;
