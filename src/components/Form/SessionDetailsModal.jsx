import React from 'react';
import { Modal, Descriptions, Divider, Button, Typography, Space, Popconfirm, Tag, Card } from 'antd';
import { DeleteOutlined, ClockCircleOutlined, MobileOutlined, DesktopOutlined, GlobalOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

const SessionDetailsModal = ({ open, onCancel, session, onDelete }) => {
    if (!session) return null;

    const handleDelete = () => {
        if (onDelete) {
            onDelete(session.sessionId);
            onCancel();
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

    // Format date to display in a friendly way
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleString('vi-VN');
    };

    // For full session details with device info and expiry
    const deviceInfo = session.deviceInfo || {};
    const activity = session.activity || {};
    const expiry = session.expiry || {};

    return (
        <Modal
            open={open}
            onCancel={onCancel}
            title="Chi tiết phiên làm việc"
            width={800}
            footer={
                <Space>
                    <Popconfirm
                        title="Xóa phiên làm việc"
                        description="Bạn có chắc chắn muốn xóa phiên làm việc này? Hành động này không thể hoàn tác."
                        onConfirm={handleDelete}
                        okText="Có"
                        cancelText="Không"
                        okButtonProps={{ danger: true }}
                    >
                        <Button type="primary" danger icon={<DeleteOutlined />}>
                            Xóa phiên làm việc
                        </Button>
                    </Popconfirm>
                    <Button onClick={onCancel}>Đóng</Button>
                </Space>
            }
        >
            <Descriptions column={2} bordered>
                <Descriptions.Item label="Session ID" span={2}>
                    {session.sessionId}
                </Descriptions.Item>
                <Descriptions.Item label="Trạng thái">
                    <Tag color={getStatusColor(session.status)}>
                        {getStatusText(session.status)}
                    </Tag>
                </Descriptions.Item>
                <Descriptions.Item label="Hoạt động cuối">
                    {formatDate(session.lastOnline)}
                </Descriptions.Item>
            </Descriptions>

            <Divider>Thông tin thiết bị</Divider>
            <Card>
                <Descriptions column={2} bordered>
                    <Descriptions.Item label="Loại thiết bị" span={2}>
                        <Space>
                            {deviceInfo.deviceType === 'Desktop' ? <DesktopOutlined /> : <MobileOutlined />}
                            {deviceInfo.deviceType || 'Không xác định'}
                        </Space>
                    </Descriptions.Item>
                    <Descriptions.Item label="Hệ điều hành">
                        {deviceInfo.os || 'Không xác định'}
                    </Descriptions.Item>
                    <Descriptions.Item label="Trình duyệt">
                        {deviceInfo.browser || 'Không xác định'}
                    </Descriptions.Item>
                    <Descriptions.Item label="User Agent" span={2}>
                        <div style={{ wordBreak: 'break-all' }}>
                            {deviceInfo.fullUserAgent || session.deviceName || 'Không xác định'}
                        </div>
                    </Descriptions.Item>
                </Descriptions>
            </Card>

            <Divider>Thời gian hoạt động</Divider>
            <Card>
                <Space direction="vertical" style={{ width: '100%' }}>
                    <Descriptions column={2} bordered>
                        <Descriptions.Item label="Tạo lúc">
                            {formatDate(activity.createdAt || session.createdAt)}
                        </Descriptions.Item>
                        <Descriptions.Item label="Cập nhật cuối">
                            {formatDate(activity.updatedAt)}
                        </Descriptions.Item>
                        <Descriptions.Item label="Hoạt động cuối">
                            {formatDate(activity.lastOnline || session.lastOnline)}
                        </Descriptions.Item>
                    </Descriptions>

                    {expiry && (
                        <>
                            <Title level={5} style={{ marginTop: 16 }}>Thời hạn</Title>
                            <Descriptions column={2} bordered>
                                <Descriptions.Item label="Hết hạn lúc">
                                    {formatDate(expiry.expiresAt)}
                                </Descriptions.Item>
                                <Descriptions.Item label="Thời gian còn lại">
                                    {expiry.remainingDays ? `${expiry.remainingDays} ngày ${expiry.remainingHours || 0} giờ` : 'Đã hết hạn'}
                                </Descriptions.Item>
                            </Descriptions>
                        </>
                    )}
                </Space>
            </Card>
        </Modal>
    );
};

export default SessionDetailsModal; 