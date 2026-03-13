import React, { useEffect, useState } from 'react';
import { 
    Table, Card, Button, Space, Statistic, Row, Col, 
    Modal, Typography, Tag, Divider, Popconfirm, Select,
    Tooltip, InputNumber, Form, Collapse
} from 'antd';
import { 
    ClockCircleOutlined, DeleteOutlined, 
    EyeOutlined, BarChartOutlined, UserOutlined, 
    MobileOutlined, DesktopOutlined, GlobalOutlined,
    InfoCircleOutlined, LineChartOutlined, SyncOutlined
} from '@ant-design/icons';
import useSessionStore from '../store/sessionStore';
import SessionDetailsModal from '../components/Form/SessionDetailsModal';

const { Title, Text, Paragraph } = Typography;
const { Panel } = Collapse;

const Sessions = () => {
    const [isStatsVisible, setStatsVisible] = useState(false);
    const [selectedSession, setSelectedSession] = useState(null);
    const [isDetailsModalOpen, setDetailsModalOpen] = useState(false);
    const [filter, setFilter] = useState('all');
    const [cleanupDays, setCleanupDays] = useState(30);
    const [isStatsLoading, setStatsLoading] = useState(false);
    const [form] = Form.useForm();

    const { 
        sessions, 
        sessionStats, 
        loading, 
        pagination, 
        fetchSessions, 
        fetchSessionStats,
        deleteSession,
        cleanupSessions
    } = useSessionStore();

    useEffect(() => {
        fetchSessions(1, 10, filter);
    }, [fetchSessions, filter]);

    const handleViewStats = async () => {
        setStatsLoading(true);
        try {
            const result = await fetchSessionStats();
            console.log('Fetch session stats result:', result);
            // Always show the modal, even if there's no data
            setStatsVisible(true);
            if (!result) {
                console.error('Failed to fetch session stats');
            }
        } catch (error) {
            console.error('Error fetching session stats:', error);
            // Still show the modal to display error state
            setStatsVisible(true);
        } finally {
            setStatsLoading(false);
        }
    };

    const handleViewDetails = async (sessionId) => {
        const session = sessions.find(s => s.sessionId === sessionId);
        if (session) {
            setSelectedSession(session);
            setDetailsModalOpen(true);
        }
    };

    const handleDeleteSession = async (sessionId) => {
        const success = await deleteSession(sessionId);
        if (success) {
            // Refresh session list if needed
            fetchSessions(pagination.current, pagination.pageSize, filter);
        }
    };

    const handleCleanupSessions = async () => {
        const success = await cleanupSessions(cleanupDays);
        if (success) {
            // Stats might have changed, refresh them
            if (isStatsVisible) {
                await fetchSessionStats();
            }
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'active': return 'green';
            case 'idle': return 'blue';
            case 'inactive': return 'orange';
            case 'expired': return 'red';
            default: return 'default';
        }
    };

    const getStatusText = (status) => {
        switch (status) {
            case 'active': return 'Hoạt động';
            case 'idle': return 'Chờ';
            case 'inactive': return 'Không hoạt động';
            case 'expired': return 'Hết hạn';
            default: return status;
        }
    };

    const columns = [
        {
            title: 'Session ID',
            dataIndex: 'sessionId',
            key: 'sessionId',
            ellipsis: true,
            width: 250,
            render: (id) => (
                <Tooltip title={id}>
                    <span>{id}</span>
                </Tooltip>
            )
        },
        {
            title: 'Thiết bị',
            dataIndex: 'deviceName',
            key: 'deviceName',
            ellipsis: true,
            render: (deviceName) => (
                <Tooltip title={deviceName}>
                    <span>{deviceName?.substring(0, 40)}...</span>
                </Tooltip>
            )
        },
        {
            title: 'Trạng thái',
            dataIndex: 'status',
            key: 'status',
            render: (status) => (
                <Tag color={getStatusColor(status)}>
                    {getStatusText(status)}
                </Tag>
            ),
            filters: [
                { text: 'Hoạt động', value: 'active' },
                { text: 'Chờ', value: 'idle' },
                { text: 'Không hoạt động', value: 'inactive' },
                { text: 'Hết hạn', value: 'expired' }
            ],
            onFilter: (value, record) => record.status === value,
        },
        {
            title: 'Hoạt động cuối',
            dataIndex: 'lastOnline',
            key: 'lastOnline',
            render: (date) => date ? new Date(date).toLocaleString('vi-VN') : 'N/A',
            sorter: (a, b) => new Date(a.lastOnline) - new Date(b.lastOnline),
        },
        {
            title: 'Thao tác',
            key: 'actions',
            render: (_, record) => (
                <Space>
                    <Button
                        type="primary"
                        icon={<EyeOutlined />}
                        onClick={() => handleViewDetails(record.sessionId)}
                    >
                        Chi tiết
                    </Button>
                    <Popconfirm
                        title="Xóa phiên làm việc"
                        description="Bạn có chắc chắn muốn xóa phiên làm việc này?"
                        onConfirm={() => handleDeleteSession(record.sessionId)}
                        okText="Có"
                        cancelText="Không"
                        okButtonProps={{ danger: true }}
                    >
                        <Button
                            danger
                            icon={<DeleteOutlined />}
                        >
                            Xóa
                        </Button>
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    const renderSessionStats = () => {
        console.log('Rendering session stats, isStatsVisible:', isStatsVisible, 'sessionStats:', sessionStats);
        
        return (
            <Modal
                title={
                    <Space>
                        <BarChartOutlined />
                        <span>Thống kê phiên làm việc</span>
                    </Space>
                }
                open={isStatsVisible}
                onCancel={() => setStatsVisible(false)}
                footer={null}
                width={800}
            >
                {!sessionStats ? (
                    <div style={{ textAlign: 'center', padding: '40px' }}>
                        <Text type="secondary">Không thể tải dữ liệu thống kê hoặc chưa có dữ liệu</Text>
                    </div>
                ) : (
                    <>
                        <Divider>Tổng quan</Divider>
                        <Row gutter={[16, 16]}>
                            <Col span={8}>
                                <Statistic 
                                    title="Tổng số phiên" 
                                    value={sessionStats.overview?.total || 0} 
                                    prefix={<GlobalOutlined />} 
                                />
                            </Col>
                            <Col span={8}>
                                <Statistic 
                                    title="Đang hoạt động" 
                                    value={sessionStats.overview?.activeNow || 0} 
                                    prefix={<UserOutlined />} 
                                />
                            </Col>
                            <Col span={8}>
                                <Statistic 
                                    title="Hoạt động 24h qua" 
                                    value={sessionStats.overview?.active24h || 0} 
                                    prefix={<ClockCircleOutlined />} 
                                />
                            </Col>
                            <Col span={8}>
                                <Statistic 
                                    title="Hoạt động 7 ngày qua" 
                                    value={sessionStats.overview?.active7d || 0} 
                                />
                            </Col>
                            <Col span={8}>
                                <Statistic 
                                    title="Hoạt động 30 ngày qua" 
                                    value={sessionStats.overview?.active30d || 0} 
                                />
                            </Col>
                            <Col span={8}>
                                <Statistic 
                                    title="Tỷ lệ không hoạt động" 
                                    value={sessionStats.overview?.inactiveRate || 0} 
                                    suffix="%" 
                                    precision={2}
                                />
                            </Col>
                        </Row>

                        <Divider>Phân bố thiết bị</Divider>
                        {sessionStats.deviceDistribution && sessionStats.deviceDistribution.length > 0 ? (
                            <Table
                                dataSource={sessionStats.deviceDistribution}
                                pagination={false}
                                columns={[
                                    {
                                        title: 'Loại thiết bị',
                                        dataIndex: 'deviceType',
                                        key: 'deviceType',
                                        render: (type) => (
                                            <Space>
                                                {type === 'Windows' || type === 'Mac OS' ? <DesktopOutlined /> : <MobileOutlined />}
                                                <span>{type}</span>
                                            </Space>
                                        ),
                                    },
                                    {
                                        title: 'Số lượng',
                                        dataIndex: 'count',
                                        key: 'count',
                                    },
                                    {
                                        title: 'Tỷ lệ',
                                        dataIndex: 'percentage',
                                        key: 'percentage',
                                        render: (value) => {
                                            const numValue = typeof value === 'number' ? value : parseFloat(value);
                                            return `${!isNaN(numValue) ? numValue.toFixed(2) : 0}%`;
                                        },
                                    },
                                ]}
                            />
                        ) : (
                            <Text>Không có dữ liệu phân bố thiết bị</Text>
                        )}

                        <Divider>Xu hướng tạo phiên</Divider>
                        {sessionStats.creationTrend && sessionStats.creationTrend.length > 0 ? (
                            <Table
                                dataSource={sessionStats.creationTrend}
                                pagination={false}
                                columns={[
                                    {
                                        title: 'Ngày',
                                        dataIndex: 'date',
                                        key: 'date',
                                    },
                                    {
                                        title: 'Số phiên mới',
                                        dataIndex: 'count',
                                        key: 'count',
                                    },
                                ]}
                            />
                        ) : (
                            <Text>Không có dữ liệu xu hướng tạo phiên</Text>
                        )}
                    </>
                )}
            </Modal>
        );
    };

    return (
        <div>
            <Card
                title={
                    <Space>
                        <ClockCircleOutlined />
                        <span>Quản lý phiên làm việc</span>
                    </Space>
                }
                extra={
                    <Space>
                        <Select
                            style={{ width: 150 }}
                            placeholder="Lọc theo trạng thái"
                            value={filter}
                            onChange={(value) => setFilter(value)}
                            options={[
                                { value: 'all', label: 'Tất cả' },
                                { value: 'active', label: 'Đang hoạt động' },
                                { value: 'inactive', label: 'Không hoạt động' }
                            ]}
                        />
                        <Button
                            type="primary"
                            icon={<BarChartOutlined />}
                            onClick={handleViewStats}
                            loading={isStatsLoading}
                        >
                            Xem thống kê
                        </Button>
                    </Space>
                }
            >
                <Collapse style={{ marginBottom: 16 }}>
                    <Panel header="Dọn dẹp phiên làm việc cũ" key="1">
                        <Form 
                            form={form} 
                            layout="inline"
                            initialValues={{ days: 30 }}
                        >
                            <Form.Item 
                                label="Số ngày không hoạt động" 
                                name="days"
                                rules={[{ required: true, message: 'Vui lòng nhập số ngày' }]}
                            >
                                <InputNumber 
                                    min={1} 
                                    max={365} 
                                    style={{ width: 100 }} 
                                    onChange={(value) => setCleanupDays(value)}
                                />
                            </Form.Item>
                            <Form.Item>
                                <Popconfirm
                                    title="Dọn dẹp phiên làm việc"
                                    description={`Bạn có chắc chắn muốn xóa tất cả phiên làm việc không hoạt động trong ${cleanupDays} ngày qua?`}
                                    onConfirm={handleCleanupSessions}
                                    okText="Có"
                                    cancelText="Không"
                                    okButtonProps={{ danger: true }}
                                >
                                    <Button 
                                        type="primary" 
                                        danger 
                                        icon={<SyncOutlined />}
                                    >
                                        Dọn dẹp
                                    </Button>
                                </Popconfirm>
                            </Form.Item>
                        </Form>
                        <Text type="secondary">
                            <InfoCircleOutlined /> Dọn dẹp sẽ xóa tất cả phiên không hoạt động trong khoảng thời gian đã chọn. 
                            Các giỏ hàng và dữ liệu liên quan cũng sẽ bị xóa.
                        </Text>
                    </Panel>
                </Collapse>

                <Table
                    columns={columns}
                    dataSource={sessions}
                    rowKey="sessionId"
                    loading={loading}
                    pagination={{
                        current: pagination.current,
                        pageSize: pagination.pageSize,
                        total: pagination.total,
                        onChange: (page, pageSize) => {
                            fetchSessions(page, pageSize, filter);
                        },
                    }}
                />
            </Card>

            {renderSessionStats()}

            <SessionDetailsModal
                open={isDetailsModalOpen}
                onCancel={() => {
                    setDetailsModalOpen(false);
                    setSelectedSession(null);
                }}
                session={selectedSession}
                onDelete={handleDeleteSession}
            />
        </div>
    );
};

export default Sessions;