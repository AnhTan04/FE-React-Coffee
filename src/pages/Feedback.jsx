import React, { useEffect, useState } from 'react';
import { 
    Table, Card, Button, Space, Tag, Select, Input, 
    Modal, Statistic, Row, Col, Tooltip, Popconfirm 
} from 'antd';
import { 
    MessageOutlined, EyeOutlined, EditOutlined, 
    DeleteOutlined, BarChartOutlined, SearchOutlined,
    UserOutlined, MailOutlined, PhoneOutlined
} from '@ant-design/icons';
import useFeedbackStore from '../store/feedbackStore';
import FeedbackDetailsModal from '../components/Form/FeedbackDetailsModal';
import FeedbackReplyModal from '../components/Form/FeedbackReplyModal';

const { Search } = Input;

const Feedback = () => {
    const [filters, setFilters] = useState({
        status: '',
        subject: '',
        search: ''
    });
    const [selectedFeedback, setSelectedFeedback] = useState(null);
    const [isDetailsModalOpen, setDetailsModalOpen] = useState(false);
    const [isReplyModalOpen, setReplyModalOpen] = useState(false);
    const [isStatsVisible, setStatsVisible] = useState(false);

    const {
        feedback,
        feedbackStats,
        subjects,
        statuses,
        loading,
        pagination,
        fetchFeedback,
        fetchFeedbackStats,
        fetchSubjects,
        fetchStatuses,
        deleteFeedback,
        getSubjectLabel,
        getStatusLabel
    } = useFeedbackStore();

    useEffect(() => {
        fetchFeedback(1, 10, filters);
        fetchSubjects();
        fetchStatuses();
    }, [fetchFeedback, fetchSubjects, fetchStatuses]);

    useEffect(() => {
        fetchFeedback(pagination.current, pagination.pageSize, filters);
    }, [filters]);

    const handleViewStats = async () => {
        await fetchFeedbackStats();
        setStatsVisible(true);
    };

    const handleViewDetails = (feedback) => {
        setSelectedFeedback(feedback);
        setDetailsModalOpen(true);
    };

    const handleReply = (feedback) => {
        setSelectedFeedback(feedback);
        setReplyModalOpen(true);
    };

    const handleDelete = async (feedbackId) => {
        const success = await deleteFeedback(feedbackId);
        if (success) {
            fetchFeedback(pagination.current, pagination.pageSize, filters);
        }
    };

    const handleFilterChange = (key, value) => {
        setFilters(prev => ({
            ...prev,
            [key]: value
        }));
    };

    const handleSearch = (value) => {
        setFilters(prev => ({
            ...prev,
            search: value
        }));
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'pending': return 'gold';
            case 'processing': return 'blue';
            case 'resolved': return 'green';
            case 'closed': return 'default';
            default: return 'default';
        }
    };

    const columns = [
        {
            title: 'ID',
            dataIndex: 'id',
            key: 'id',
            width: 60,
        },
        {
            title: 'Thông tin khách hàng',
            key: 'customer',
            render: (_, record) => (
                <div>
                    <div style={{ fontWeight: 'bold', marginBottom: 4 }}>
                        <UserOutlined style={{ marginRight: 4 }} />
                        {record.fullName}
                    </div>
                    <div style={{ fontSize: '12px', color: '#666', marginBottom: 2 }}>
                        <MailOutlined style={{ marginRight: 4 }} />
                        {record.email}
                    </div>
                    <div style={{ fontSize: '12px', color: '#666' }}>
                        <PhoneOutlined style={{ marginRight: 4 }} />
                        {record.phone}
                    </div>
                </div>
            ),
            width: 200,
        },
        {
            title: 'Chủ đề',
            dataIndex: 'subject',
            key: 'subject',
            render: (subject) => (
                <Tag color="blue">{getSubjectLabel(subject)}</Tag>
            ),
            width: 120,
        },
        {
            title: 'Nội dung',
            dataIndex: 'content',
            key: 'content',
            render: (content) => (
                <Tooltip title={content}>
                    <div style={{ 
                        maxWidth: 200, 
                        overflow: 'hidden', 
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                    }}>
                        {content}
                    </div>
                </Tooltip>
            ),
            width: 220,
        },
        {
            title: 'Trạng thái',
            dataIndex: 'status',
            key: 'status',
            render: (status) => (
                <Tag color={getStatusColor(status)}>
                    {getStatusLabel(status)}
                </Tag>
            ),
            width: 100,
        },
        {
            title: 'Phản hồi',
            dataIndex: 'adminReply',
            key: 'adminReply',
            render: (adminReply) => (
                adminReply ? (
                    <Tooltip title={adminReply}>
                        <Tag color="green">Đã phản hồi</Tag>
                    </Tooltip>
                ) : (
                    <Tag color="orange">Chưa phản hồi</Tag>
                )
            ),
            width: 100,
        },
        {
            title: 'Ngày tạo',
            dataIndex: 'createdAt',
            key: 'createdAt',
            render: (date) => date ? new Date(date).toLocaleString('vi-VN') : 'N/A',
            width: 140,
        },
        {
            title: 'Thao tác',
            key: 'actions',
            render: (_, record) => (
                <Space direction="vertical" size="small">
                    <Space size="small">
                        <Button
                            type="link"
                            size="small"
                            icon={<EyeOutlined />}
                            onClick={() => handleViewDetails(record)}
                        >
                            Chi tiết
                        </Button>
                        <Button
                            type="primary"
                            size="small"
                            icon={<EditOutlined />}
                            onClick={() => handleReply(record)}
                        >
                            Phản hồi
                        </Button>
                    </Space>
                    <Popconfirm
                        title="Xóa feedback"
                        description="Bạn có chắc chắn muốn xóa feedback này?"
                        onConfirm={() => handleDelete(record.id)}
                        okText="Có"
                        cancelText="Không"
                        okButtonProps={{ danger: true }}
                    >
                        <Button
                            danger
                            size="small"
                            icon={<DeleteOutlined />}
                        >
                            Xóa
                        </Button>
                    </Popconfirm>
                </Space>
            ),
            width: 120,
        },
    ];

    const renderStatsModal = () => {
        if (!feedbackStats) return null;

        return (
            <Modal
                title={
                    <Space>
                        <BarChartOutlined />
                        <span>Thống kê Feedback</span>
                    </Space>
                }
                open={isStatsVisible}
                onCancel={() => setStatsVisible(false)}
                footer={null}
                width={600}
            >
                <Row gutter={[16, 16]}>
                    <Col span={12}>
                        <Statistic 
                            title="Tổng số feedback" 
                            value={feedbackStats.total} 
                            prefix={<MessageOutlined />} 
                        />
                    </Col>
                    <Col span={12}>
                        <Statistic 
                            title="Chờ xử lý" 
                            value={feedbackStats.pending} 
                            valueStyle={{ color: '#faad14' }}
                        />
                    </Col>
                    <Col span={12}>
                        <Statistic 
                            title="Đang xử lý" 
                            value={feedbackStats.processing} 
                            valueStyle={{ color: '#1890ff' }}
                        />
                    </Col>
                    <Col span={12}>
                        <Statistic 
                            title="Đã giải quyết" 
                            value={feedbackStats.resolved} 
                            valueStyle={{ color: '#52c41a' }}
                        />
                    </Col>
                    <Col span={12}>
                        <Statistic 
                            title="Đã đóng" 
                            value={feedbackStats.closed} 
                            valueStyle={{ color: '#8c8c8c' }}
                        />
                    </Col>
                    <Col span={12}>
                        <Statistic 
                            title="Tỷ lệ giải quyết" 
                            value={feedbackStats.total > 0 ? 
                                ((feedbackStats.resolved / feedbackStats.total) * 100).toFixed(1) : 0
                            } 
                            suffix="%" 
                            valueStyle={{ color: '#52c41a' }}
                        />
                    </Col>
                </Row>
            </Modal>
        );
    };

    return (
        <div>
            <Card
                title={
                    <Space>
                        <MessageOutlined />
                        <span>Quản lý Feedback</span>
                    </Space>
                }
                extra={
                    <Button
                        type="primary"
                        icon={<BarChartOutlined />}
                        onClick={handleViewStats}
                    >
                        Xem thống kê
                    </Button>
                }
            >
                {/* Filters */}
                <div style={{ marginBottom: 16 }}>
                    <Row gutter={[16, 16]}>
                        <Col xs={24} sm={12} md={6}>
                            <Select
                                allowClear
                                style={{ width: '100%' }}
                                placeholder="Lọc theo trạng thái"
                                value={filters.status}
                                onChange={(value) => handleFilterChange('status', value)}
                            >
                                {statuses.map(status => (
                                    <Select.Option key={status.value} value={status.value}>
                                        {status.label}
                                    </Select.Option>
                                ))}
                            </Select>
                        </Col>
                        <Col xs={24} sm={12} md={6}>
                            <Select
                                allowClear
                                style={{ width: '100%' }}
                                placeholder="Lọc theo chủ đề"
                                value={filters.subject}
                                onChange={(value) => handleFilterChange('subject', value)}
                            >
                                {subjects.map(subject => (
                                    <Select.Option key={subject.value} value={subject.value}>
                                        {subject.label}
                                    </Select.Option>
                                ))}
                            </Select>
                        </Col>
                        <Col xs={24} sm={24} md={12}>
                            <Search
                                placeholder="Tìm kiếm theo tên, email, nội dung..."
                                allowClear
                                enterButton={<SearchOutlined />}
                                onSearch={handleSearch}
                                style={{ width: '100%' }}
                            />
                        </Col>
                    </Row>
                </div>

                <Table
                    columns={columns}
                    dataSource={feedback}
                    rowKey="id"
                    loading={loading}
                    scroll={{ x: 1200 }}
                    pagination={{
                        current: pagination.current,
                        pageSize: pagination.pageSize,
                        total: pagination.total,
                        showSizeChanger: true,
                        showQuickJumper: true,
                        showTotal: (total, range) => 
                            `${range[0]}-${range[1]} của ${total} feedback`,
                        onChange: (page, pageSize) => {
                            fetchFeedback(page, pageSize, filters);
                        },
                    }}
                />
            </Card>

            {renderStatsModal()}

            <FeedbackDetailsModal
                open={isDetailsModalOpen}
                onCancel={() => {
                    setDetailsModalOpen(false);
                    setSelectedFeedback(null);
                }}
                feedback={selectedFeedback}
            />

            <FeedbackReplyModal
                open={isReplyModalOpen}
                onCancel={() => {
                    setReplyModalOpen(false);
                    setSelectedFeedback(null);
                }}
                feedback={selectedFeedback}
                onSuccess={() => {
                    fetchFeedback(pagination.current, pagination.pageSize, filters);
                    setReplyModalOpen(false);
                    setSelectedFeedback(null);
                }}
            />
        </div>
    );
};

export default Feedback; 