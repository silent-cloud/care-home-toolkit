import { useEffect, useState } from 'react';
import {
    BellOutlined,
    EditOutlined,
    PlusOutlined,
    SearchOutlined,
} from '@ant-design/icons';
import {
    Alert,
    Avatar,
    Badge,
    Button,
    Card,
    Input,
    Layout,
    Spin,
    Typography,
} from 'antd';
import type { QueryData } from '@supabase/supabase-js';
import { useNavigate } from 'react-router';
import AppSidebar from '../components/AppSidebar';
import { useAdminContext } from '../contexts/AdminContext';
import { supabase } from '../lib/supabase';

const { Content, Header } = Layout;
const { Title, Text } = Typography;

function getResidentsQuery() {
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
                created_at,
                contact:contacts!residents_contact_id_fkey (
                    first_name,
                    last_name,
                    middle_name,
                    street,
                    city,
                    state,
                    zip_code,
                    emails ( email ),
                    phone_numbers ( phone_number, type )
                )
            `,
        )
        .order('created_at', { ascending: false });
}

type ResidentRecord = QueryData<ReturnType<typeof getResidentsQuery>>[number];

function ResidentsPage() {
    const navigate = useNavigate();
    const { isAdmin } = useAdminContext();
    const [activeNav, setActiveNav] = useState('residents');
    const [query, setQuery] = useState('');
    const [residents, setResidents] = useState<ResidentRecord[]>([]);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        let isCurrent = true;

        const loadResidents = async () => {
            setIsLoading(true);
            setLoadError(null);

            try {
                const { data, error } = await getResidentsQuery();

                if (error) {
                    if (isCurrent) {
                        setLoadError(
                            'We could not load residents. Please try again or contact support.',
                        );
                    }
                    return;
                }

                if (isCurrent) {
                    setResidents(data ?? []);
                }
            } catch {
                if (isCurrent) {
                    setLoadError(
                        'We could not load residents. Please try again or contact support.',
                    );
                }
            } finally {
                if (isCurrent) {
                    setIsLoading(false);
                }
            }
        };

        void loadResidents();

        return () => {
            isCurrent = false;
        };
    }, []);

    const normalizedQuery = query.trim().toLowerCase();
    const filteredResidents = residents.filter((resident) => {
        const contact = resident.contact;
        const searchText = [
            resident.first_name,
            resident.middle_name,
            resident.last_name,
            contact?.first_name,
            contact?.middle_name,
            contact?.last_name,
            contact?.street,
            contact?.city,
            contact?.state,
            contact?.zip_code,
            ...(contact?.emails.map(({ email }) => email) ?? []),
            ...(contact?.phone_numbers.map(
                ({ phone_number }) => phone_number,
            ) ?? []),
        ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();

        return searchText.includes(normalizedQuery);
    });

    return (
        <Layout className="app-shell">
            <AppSidebar activeKey={activeNav} onSelect={setActiveNav} />

            <Layout className="workspace">
                <Header className="topbar">
                    <div>
                        <Title level={2}>Residents</Title>
                    </div>
                    <div className="top-actions">
                        <Input
                            allowClear
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            placeholder="Search residents"
                            prefix={<SearchOutlined />}
                            className="resident-search"
                        />
                        <Badge dot color="#c98958">
                            <Button
                                aria-label="Notifications"
                                icon={<BellOutlined />}
                                className="notification-button"
                            />
                        </Badge>
                    </div>
                </Header>

                <Content className="dashboard residents-page">
                    <Card
                        className="residents-panel"
                        title={
                            <div className="panel-title">
                                <Title level={4}>All Residents</Title>
                                <Text>
                                    {loadError
                                        ? 'Unable to load residents'
                                        : `${filteredResidents.length} of ${residents.length} residents`}
                                </Text>
                            </div>
                        }
                        extra={
                            isAdmin ? (
                                <Button
                                    type="primary"
                                    icon={<PlusOutlined />}
                                    onClick={() => navigate('/residents/new')}
                                >
                                    Add resident
                                </Button>
                            ) : null
                        }
                        variant="borderless"
                    >
                        {loadError ? (
                            <Alert
                                type="error"
                                showIcon
                                title="Residents could not be loaded"
                                description={loadError}
                            />
                        ) : isLoading ? (
                            <div className="empty-state">
                                <Spin />
                                <div>Loading residents…</div>
                            </div>
                        ) : (
                            <div className="resident-list">
                                {filteredResidents.map((resident) => {
                                    const name = [
                                        resident.first_name,
                                        resident.middle_name,
                                        resident.last_name,
                                    ]
                                        .filter(Boolean)
                                        .join(' ');
                                    const contact = resident.contact;
                                    const contactName = contact
                                        ? [
                                              contact.first_name,
                                              contact.middle_name,
                                              contact.last_name,
                                          ]
                                              .filter(Boolean)
                                              .join(' ')
                                        : 'No contact';
                                    const address = contact
                                        ? [
                                              contact.street,
                                              contact.city,
                                              contact.state,
                                              contact.zip_code,
                                          ]
                                              .filter(Boolean)
                                              .join(', ')
                                        : '';
                                    const contactMethods = contact
                                        ? [
                                              ...contact.emails.map(
                                                  ({ email }) => email,
                                              ),
                                              ...contact.phone_numbers.map(
                                                  ({ phone_number, type }) =>
                                                      `${phone_number} (${type})`,
                                              ),
                                          ]
                                              .filter(Boolean)
                                              .join(' · ')
                                        : '';
                                    const careDates = [
                                        resident.care_start_date &&
                                            `From ${resident.care_start_date}`,
                                        resident.care_end_date &&
                                            `To ${resident.care_end_date}`,
                                    ]
                                        .filter(Boolean)
                                        .join(' · ');

                                    return (
                                        <div
                                            className="resident-row resident-directory-row"
                                            key={resident.id}
                                        >
                                            <Avatar className="resident-avatar">
                                                {`${resident.first_name[0] ?? ''}${resident.last_name[0] ?? ''}`.toUpperCase()}
                                            </Avatar>
                                            <div className="resident-name">
                                                <strong>{name}</strong>
                                                <Text>
                                                    Contact: {contactName}
                                                </Text>
                                                {address && (
                                                    <Text>{address}</Text>
                                                )}
                                                {contactMethods && (
                                                    <Text>
                                                        {contactMethods}
                                                    </Text>
                                                )}
                                            </div>
                                            <div className="resident-care-period">
                                                <Text>
                                                    {careDates ||
                                                        'Care dates not set'}
                                                </Text>
                                            </div>
                                            <time
                                                dateTime={resident.created_at}
                                            >
                                                Added{' '}
                                                {new Date(
                                                    resident.created_at,
                                                ).toLocaleDateString()}
                                            </time>
                                            {isAdmin && (
                                                <Button
                                                    type="text"
                                                    className="resident-edit-button"
                                                    aria-label={`Edit ${name}`}
                                                    icon={<EditOutlined />}
                                                    onClick={() =>
                                                        navigate(
                                                            `/residents/${resident.id}/edit`,
                                                        )
                                                    }
                                                />
                                            )}
                                        </div>
                                    );
                                })}
                                {filteredResidents.length === 0 && (
                                    <div className="empty-state">
                                        {residents.length === 0
                                            ? 'No residents have been added yet.'
                                            : 'No residents match your search.'}
                                    </div>
                                )}
                            </div>
                        )}
                    </Card>
                </Content>
            </Layout>
        </Layout>
    );
}

export default ResidentsPage;
