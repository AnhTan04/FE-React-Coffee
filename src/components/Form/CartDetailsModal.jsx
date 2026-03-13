import React from 'react';
import { Modal, Descriptions, Table, Divider, Button, Typography, Space, Popconfirm } from 'antd';
import { DeleteOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

const CartDetailsModal = ({ open, onCancel, cart, onDelete }) => {
    if (!cart) return null;

    const handleDelete = () => {
        if (onDelete) {
            onDelete(cart.sessionId);
            onCancel();
        }
    };

    const columns = [
        {
            title: 'Sản phẩm',
            dataIndex: 'product',
            key: 'product',
            render: (product) => product ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <img
                        src={product.image}
                        alt={product.name}
                        style={{ width: 50, height: 50, objectFit: 'cover' }}
                    />
                    <span>{product.name}</span>
                </div>
            ) : null,
        },
        {
            title: 'Đơn giá',
            dataIndex: 'product',
            key: 'price',
            render: (product) => product?.price ? `${product.price.toLocaleString('vi-VN')}đ` : '0đ',
        },
        {
            title: 'Số lượng',
            dataIndex: 'quantity',
            key: 'quantity',
            render: (quantity) => quantity || 0,
        },
        {
            title: 'Thành tiền',
            dataIndex: 'total',
            key: 'total',
            render: (total) => total ? `${total.toLocaleString('vi-VN')}đ` : '0đ',
        },
    ];

    return (
        <Modal
            open={open}
            onCancel={onCancel}
            title="Chi tiết giỏ hàng"
            width={800}
            footer={
                <Space>
                    <Popconfirm
                        title="Xóa giỏ hàng"
                        description="Bạn có chắc chắn muốn xóa giỏ hàng này? Hành động này không thể hoàn tác."
                        onConfirm={handleDelete}
                        okText="Có"
                        cancelText="Không"
                        okButtonProps={{ danger: true }}
                    >
                        <Button type="primary" danger icon={<DeleteOutlined />}>
                            Xóa giỏ hàng
                        </Button>
                    </Popconfirm>
                    <Button onClick={onCancel}>Đóng</Button>
                </Space>
            }
        >
            <Descriptions column={2} bordered>
                <Descriptions.Item label="Session ID" span={2}>
                    {cart.sessionId}
                </Descriptions.Item>
                <Descriptions.Item label="Số lượng sản phẩm">
                    {cart.itemCount || 0}
                </Descriptions.Item>
                <Descriptions.Item label="Tổng tiền">
                    {cart.total ? `${cart.total.toLocaleString('vi-VN')}đ` : '0đ'}
                </Descriptions.Item>
                <Descriptions.Item label="Cập nhật cuối" span={2}>
                    {cart.lastUpdated ? new Date(cart.lastUpdated).toLocaleString('vi-VN') : 'N/A'}
                </Descriptions.Item>
            </Descriptions>

            <Divider>Chi tiết sản phẩm</Divider>
            <Table
                columns={columns}
                dataSource={cart.items || []}
                pagination={false}
                rowKey="id"
            />

            <Divider />
            <div style={{ textAlign: 'right' }}>
                <Title level={4}>
                    Tổng cộng: {cart.total ? `${cart.total.toLocaleString('vi-VN')}đ` : '0đ'}
                </Title>
                <Text type="secondary">
                    Khi xóa giỏ hàng, số lượng tồn kho của tất cả sản phẩm trong giỏ sẽ được hoàn lại
                </Text>
            </div>
        </Modal>
    );
};

export default CartDetailsModal; 