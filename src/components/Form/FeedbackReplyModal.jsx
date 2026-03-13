import React, { useState, useEffect } from 'react';
import { Modal, Form, Input, Select, Button, Space, Divider, Typography, Tag } from 'antd';
import { MessageOutlined, SendOutlined } from '@ant-design/icons';
import useFeedbackStore from '../../store/feedbackStore';

const { TextArea } = Input;
const { Title, Text } = Typography;

const FeedbackReplyModal = ({ open, onCancel, feedback, onSuccess }) => {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);

    const { 
        statuses, 
        updateFeedbackStatus, 
        getSubjectLabel, 
        getStatusLabel 
    } = useFeedbackStore();

    useEffect(() => {
        if (feedback && open) {
            form.setFieldsValue({
                status: feedback.status,
                adminReply: feedback.adminReply || ''
            });
        }
    }, [feedback, open, form]);

    const handleSubmit = async (values) => {
        if (!feedback) return;

        setLoading(true);
        try {
            const result = await updateFeedbackStatus(feedback.id, values);
            if (result) {
                form.resetFields();
                if (onSuccess) {
                    onSuccess();
                }
            }
        } catch (error) {
            console.error('Failed to update feedback:', error);
        } finally {
            setLoading(false);
        }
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

    if (!feedback) return null;

    return (
        <Modal
            open={open}
            onCancel={onCancel}
            title={
                <Space>
                    <MessageOutlined />
                    <span>Phản hồi Feedback #{feedback.id}</span>
                </Space>
            }
            width={800}
            footer={null}
        >
            {/* Feedback Information */}
            <div style={{ 
                padding: 16, 
                backgroundColor: '#fafafa', 
                borderRadius: 6, 
                marginBottom: 16 
            }}>
                <div style={{ marginBottom: 12 }}>
                    <Space>
                        <Text strong>Khách hàng:</Text>
                        <Text>{feedback.fullName}</Text>
                        <Text type="secondary">({feedback.email})</Text>
                    </Space>
                </div>
                <div style={{ marginBottom: 12 }}>
                    <Space>
                        <Text strong>Chủ đề:</Text>
                        <Tag color={getSubjectColor(feedback.subject)}>
                            {getSubjectLabel(feedback.subject)}
                        </Tag>
                        <Text strong>Trạng thái hiện tại:</Text>
                        <Tag color={getStatusColor(feedback.status)}>
                            {getStatusLabel(feedback.status)}
                        </Tag>
                    </Space>
                </div>
                <div>
                    <Text strong>Nội dung:</Text>
                    <div style={{ 
                        marginTop: 8, 
                        padding: 12, 
                        backgroundColor: 'white', 
                        borderRadius: 4,
                        border: '1px solid #d9d9d9'
                    }}>
                        <Text style={{ whiteSpace: 'pre-wrap' }}>{feedback.content}</Text>
                    </div>
                </div>
            </div>

            <Divider>Phản hồi và cập nhật trạng thái</Divider>

            <Form
                form={form}
                layout="vertical"
                onFinish={handleSubmit}
                initialValues={{
                    status: feedback.status,
                    adminReply: feedback.adminReply || ''
                }}
            >
                <Form.Item
                    label="Trạng thái"
                    name="status"
                    rules={[
                        { required: true, message: 'Vui lòng chọn trạng thái' }
                    ]}
                >
                    <Select placeholder="Chọn trạng thái">
                        {statuses.map(status => (
                            <Select.Option key={status.value} value={status.value}>
                                <Tag color={getStatusColor(status.value)} style={{ marginRight: 8 }}>
                                    {status.label}
                                </Tag>
                            </Select.Option>
                        ))}
                    </Select>
                </Form.Item>

                <Form.Item
                    label="Phản hồi từ Admin"
                    name="adminReply"
                    rules={[
                        { required: true, message: 'Vui lòng nhập phản hồi' },
                        { min: 10, message: 'Phản hồi phải có ít nhất 10 ký tự' }
                    ]}
                >
                    <TextArea
                        rows={6}
                        placeholder="Nhập phản hồi cho khách hàng..."
                        showCount
                        maxLength={1000}
                    />
                </Form.Item>

                <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
                    <Space>
                        <Button onClick={onCancel}>
                            Hủy
                        </Button>
                        <Button 
                            type="primary" 
                            htmlType="submit" 
                            loading={loading}
                            icon={<SendOutlined />}
                        >
                            Gửi phản hồi
                        </Button>
                    </Space>
                </Form.Item>
            </Form>

            {feedback.adminReply && (
                <>
                    <Divider>Phản hồi trước đó</Divider>
                    <div style={{ 
                        padding: 12, 
                        backgroundColor: '#e6f7ff', 
                        borderRadius: 4,
                        border: '1px solid #91d5ff'
                    }}>
                        <Text style={{ whiteSpace: 'pre-wrap' }}>{feedback.adminReply}</Text>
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
        </Modal>
    );
};

export default FeedbackReplyModal; 