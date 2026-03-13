import React, { useState, useEffect } from 'react';
import { Form, Input, Select, Button, Card, Typography, Space, message } from 'antd';
import { MessageOutlined, SendOutlined, UserOutlined, MailOutlined, PhoneOutlined } from '@ant-design/icons';
import useFeedbackStore from '../../store/feedbackStore';

const { TextArea } = Input;
const { Title, Text } = Typography;

const FeedbackForm = ({ onSuccess }) => {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);

    const { 
        subjects, 
        createFeedback, 
        fetchSubjects 
    } = useFeedbackStore();

    useEffect(() => {
        fetchSubjects();
    }, [fetchSubjects]);

    const handleSubmit = async (values) => {
        setLoading(true);
        try {
            const result = await createFeedback(values);
            if (result) {
                form.resetFields();
                message.success('Cảm ơn bạn đã gửi feedback! Chúng tôi sẽ phản hồi sớm nhất có thể.');
                if (onSuccess) {
                    onSuccess(result);
                }
            }
        } catch (error) {
            console.error('Failed to create feedback:', error);
        } finally {
            setLoading(false);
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
        <Card
            title={
                <Space>
                    <MessageOutlined />
                    <span>Gửi Feedback</span>
                </Space>
            }
            style={{ maxWidth: 600, margin: '0 auto' }}
        >
            <div style={{ marginBottom: 16 }}>
                <Text type="secondary">
                    Chúng tôi rất mong nhận được ý kiến đóng góp từ bạn để cải thiện dịch vụ. 
                    Vui lòng điền thông tin bên dưới.
                </Text>
            </div>

            <Form
                form={form}
                layout="vertical"
                onFinish={handleSubmit}
                requiredMark={false}
            >
                <Form.Item
                    label={
                        <span>
                            <UserOutlined style={{ marginRight: 4 }} />
                            Họ và tên
                        </span>
                    }
                    name="fullName"
                    rules={[
                        { required: true, message: 'Vui lòng nhập họ và tên' },
                        { min: 2, message: 'Họ tên phải có ít nhất 2 ký tự' },
                        { max: 100, message: 'Họ tên không được quá 100 ký tự' }
                    ]}
                >
                    <Input 
                        placeholder="Nhập họ và tên của bạn"
                        size="large"
                    />
                </Form.Item>

                <Form.Item
                    label={
                        <span>
                            <MailOutlined style={{ marginRight: 4 }} />
                            Email
                        </span>
                    }
                    name="email"
                    rules={[
                        { required: true, message: 'Vui lòng nhập email' },
                        { type: 'email', message: 'Email không hợp lệ' }
                    ]}
                >
                    <Input 
                        placeholder="Nhập địa chỉ email của bạn"
                        size="large"
                    />
                </Form.Item>

                <Form.Item
                    label={
                        <span>
                            <PhoneOutlined style={{ marginRight: 4 }} />
                            Số điện thoại
                        </span>
                    }
                    name="phone"
                    rules={[
                        { required: true, message: 'Vui lòng nhập số điện thoại' },
                        { 
                            pattern: /^[0-9]{10,11}$/, 
                            message: 'Số điện thoại phải có 10-11 chữ số' 
                        }
                    ]}
                >
                    <Input 
                        placeholder="Nhập số điện thoại của bạn"
                        size="large"
                    />
                </Form.Item>

                <Form.Item
                    label="Chủ đề"
                    name="subject"
                    rules={[
                        { required: true, message: 'Vui lòng chọn chủ đề' }
                    ]}
                >
                    <Select 
                        placeholder="Chọn chủ đề phù hợp"
                        size="large"
                    >
                        {subjects.map(subject => (
                            <Select.Option key={subject.value} value={subject.value}>
                                <Space>
                                    <span style={{ 
                                        display: 'inline-block',
                                        width: 8,
                                        height: 8,
                                        borderRadius: '50%',
                                        backgroundColor: getSubjectColor(subject.value) === 'default' ? '#d9d9d9' : 
                                            getSubjectColor(subject.value) === 'blue' ? '#1890ff' :
                                            getSubjectColor(subject.value) === 'green' ? '#52c41a' :
                                            getSubjectColor(subject.value) === 'orange' ? '#fa8c16' :
                                            getSubjectColor(subject.value) === 'purple' ? '#722ed1' : '#d9d9d9'
                                    }} />
                                    {subject.label}
                                </Space>
                            </Select.Option>
                        ))}
                    </Select>
                </Form.Item>

                <Form.Item
                    label="Nội dung"
                    name="content"
                    rules={[
                        { required: true, message: 'Vui lòng nhập nội dung feedback' },
                        { min: 10, message: 'Nội dung phải có ít nhất 10 ký tự' },
                        { max: 2000, message: 'Nội dung không được quá 2000 ký tự' }
                    ]}
                >
                    <TextArea
                        rows={6}
                        placeholder="Nhập nội dung feedback của bạn..."
                        showCount
                        maxLength={2000}
                    />
                </Form.Item>

                <Form.Item style={{ marginBottom: 0, textAlign: 'center' }}>
                    <Button 
                        type="primary" 
                        htmlType="submit" 
                        loading={loading}
                        icon={<SendOutlined />}
                        size="large"
                        style={{ minWidth: 120 }}
                    >
                        Gửi Feedback
                    </Button>
                </Form.Item>
            </Form>

            <div style={{ 
                marginTop: 24, 
                padding: 16, 
                backgroundColor: '#f6ffed', 
                borderRadius: 6,
                border: '1px solid #b7eb8f'
            }}>
                <Text type="secondary" style={{ fontSize: '12px' }}>
                    <strong>Lưu ý:</strong> Thông tin của bạn sẽ được bảo mật và chỉ sử dụng để phản hồi feedback. 
                    Chúng tôi sẽ liên hệ với bạn qua email hoặc số điện thoại đã cung cấp.
                </Text>
            </div>
        </Card>
    );
};

export default FeedbackForm; 