import React from 'react';
import { Modal, Descriptions, Tag, Divider, Typography } from 'antd';
import { 
    UserOutlined, MailOutlined, PhoneOutlined, 
    MessageOutlined, CalendarOutlined 
} from '@ant-design/icons';
import useFeedbackStore from '../../store/feedbackStore';

const { Title, Paragraph } = Typography;

const FeedbackDetailsModal = ({ open, onCancel, feedback }) => {
    if (!feedback) return null;

    const { getSubjectLabel, getStatusLabel } = useFeedbackStore();

    const getStatusColor = (status) => {
        switch (status) {
            case 'pending': return 'gold';
            case 'processing': return 'blue';
            case 'resolved': return 'green';
            case 'closed': return 'default';
            default: return 'default';
        }
    };

    const getSubjectColor = (subject) => {
        switch (subject) {
            case 'product': return 'blue';
            case 'order': return 'green';
            case 'technical_support': return 'orange';
            case 'partnership': return 'purple';
            case 'other': return 'default';
            default: return 'default';
        }
    };

    return (
        <Modal
            open={open}
            onCancel={onCancel}
            title={
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <MessageOutlined />
                    <span>Chi tiết Feedback #{feedback.id}</span>
                </div>
            }
            width={800}
            footer={null}
        >
            <Descriptions column={2} bordered>
                <Descriptions.Item 
                    label={
                        <span>
                            <UserOutlined style={{ marginRight: 4 }} />
                            Họ tên
                        </span>
                    }
                >
                    {feedback.fullName}
                </Descriptions.Item>
                <Descriptions.Item 
                    label={
                        <span>
                            <MailOutlined style={{ marginRight: 4 }} />
                            Email
                        </span>
                    }
                >
                    {feedback.email}
                </Descriptions.Item>
                <Descriptions.Item 
                    label={
                        <span>
                            <PhoneOutlined style={{ marginRight: 4 }} />
                            Số điện thoại
                        </span>
                    }
                >
                    {feedback.phone}
                </Descriptions.Item>
                <Descriptions.Item label="Chủ đề">
                    <Tag color={getSubjectColor(feedback.subject)}>
                        {getSubjectLabel(feedback.subject)}
                    </Tag>
                </Descriptions.Item>
                <Descriptions.Item label="Trạng thái">
                    <Tag color={getStatusColor(feedback.status)}>
                        {getStatusLabel(feedback.status)}
                    </Tag>
                </Descriptions.Item>
                <Descriptions.Item 
                    label={
                        <span>
                            <CalendarOutlined style={{ marginRight: 4 }} />
                            Ngày tạo
                        </span>
                    }
                >
                    {feedback.createdAt ? new Date(feedback.createdAt).toLocaleString('vi-VN') : 'N/A'}
                </Descriptions.Item>
            </Descriptions>

            <Divider>Nội dung Feedback</Divider>
            <div style={{ 
                padding: 16, 
                backgroundColor: '#f5f5f5', 
                borderRadius: 6,
                marginBottom: 16
            }}>
                <Paragraph style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
                    {feedback.content}
                </Paragraph>
            </div>

            {feedback.adminReply && (
                <>
                    <Divider>Phản hồi từ Admin</Divider>
                    <div style={{ 
                        padding: 16, 
                        backgroundColor: '#e6f7ff', 
                        borderRadius: 6,
                        border: '1px solid #91d5ff'
                    }}>
                        <Paragraph style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
                            {feedback.adminReply}
                        </Paragraph>
                        {feedback.updatedAt && feedback.updatedAt !== feedback.createdAt && (
                            <div style={{ 
                                marginTop: 8, 
                                fontSize: '12px', 
                                color: '#666',
                                textAlign: 'right'
                            }}>
                                Phản hồi lúc: {new Date(feedback.updatedAt).toLocaleString('vi-VN')}
                            </div>
                        )}
                    </div>
                </>
            )}

            {!feedback.adminReply && (
                <>
                    <Divider>Phản hồi từ Admin</Divider>
                    <div style={{ 
                        padding: 16, 
                        backgroundColor: '#fff2e8', 
                        borderRadius: 6,
                        border: '1px solid #ffbb96',
                        textAlign: 'center',
                        color: '#d46b08'
                    }}>
                        Chưa có phản hồi từ admin
                    </div>
                </>
            )}
        </Modal>
    );
};

export default FeedbackDetailsModal; 