import React, { useEffect, useState } from 'react';
import { 
    Table, Card, Button, Space, Statistic, Row, Col, 
    Modal, Collapse, Typography, Tag, Divider, Popconfirm 
} from 'antd';
import { 
    ShoppingCartOutlined, DeleteOutlined, 
    EyeOutlined, AreaChartOutlined, DollarOutlined, 
    RiseOutlined, NumberOutlined
} from '@ant-design/icons';
import useCartStore from '../store/cartStore';
import CartDetailsModal from '../components/Form/CartDetailsModal';

const { Panel } = Collapse;
const { Title, Text } = Typography;

const AdminCarts = () => {
    const [isStatsVisible, setStatsVisible] = useState(false);
    const [selectedCart, setSelectedCart] = useState(null);
    const [isDetailsModalOpen, setDetailsModalOpen] = useState(false);

    const { 
        adminCarts, 
        cartStats, 
        loading, 
        pagination, 
        fetchAllCarts, 
        fetchCartStats,
        deleteCart
    } = useCartStore();

    useEffect(() => {
        fetchAllCarts(1, 10);
    }, [fetchAllCarts]);

    const handleViewStats = async () => {
        await fetchCartStats();
        setStatsVisible(true);
    };

    const handleViewDetails = async (sessionId) => {
        const cart = adminCarts.find(c => c.sessionId === sessionId);
        if (cart) {
            setSelectedCart(cart);
            setDetailsModalOpen(true);
        }
    };

    const handleDeleteCart = async (sessionId) => {
        const success = await deleteCart(sessionId);
        if (success) {
            // Refresh cart list if needed
            fetchAllCarts(pagination.current, pagination.pageSize);
        }
    };

    const columns = [
        {
            title: 'Session ID',
            dataIndex: 'sessionId',
            key: 'sessionId',
            ellipsis: true,
            width: 200,
        },
        {
            title: 'Số lượng sản phẩm',
            dataIndex: 'itemCount',
            key: 'itemCount',
            sorter: (a, b) => a.itemCount - b.itemCount,
        },
        {
            title: 'Tổng tiền',
            dataIndex: 'total',
            key: 'total',
            render: (total) => total ? `${Math.round(total).toLocaleString('vi-VN')} VND` : '0 VND',
            sorter: (a, b) => a.total - b.total,
        },
        {
            title: 'Cập nhật cuối',
            dataIndex: 'lastUpdated',
            key: 'lastUpdated',
            render: (date) => date ? new Date(date).toLocaleString('vi-VN') : 'N/A',
            sorter: (a, b) => new Date(a.lastUpdated) - new Date(b.lastUpdated),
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
                        title="Xóa giỏ hàng"
                        description="Bạn có chắc chắn muốn xóa giỏ hàng này?"
                        onConfirm={() => handleDeleteCart(record.sessionId)}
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

    const renderCartStats = () => {
        if (!cartStats) return null;

        return (
            <Modal
                title={
                    <Space>
                        <AreaChartOutlined />
                        <span>Thống kê giỏ hàng</span>
                    </Space>
                }
                open={isStatsVisible}
                onCancel={() => setStatsVisible(false)}
                footer={null}
                width={800}
            >
                <Row gutter={[16, 16]}>
                    <Col span={8}>
                        <Statistic 
                            title="Tổng số giỏ hàng" 
                            value={cartStats.totalCarts} 
                            prefix={<ShoppingCartOutlined />} 
                        />
                    </Col>
                    <Col span={8}>
                        <Statistic 
                            title="Tổng số sản phẩm" 
                            value={cartStats.totalItems} 
                            prefix={<NumberOutlined />} 
                        />
                    </Col>
                    <Col span={8}>
                        <Statistic 
                            title="Tổng giá trị" 
                            value={cartStats.totalValue?.toLocaleString('vi-VN') + 'đ'} 
                            prefix={<DollarOutlined />} 
                        />
                    </Col>
                    <Col span={12}>
                        <Statistic 
                            title="Trung bình sản phẩm/giỏ hàng" 
                            value={cartStats.averageItemsPerCart?.toFixed(2)} 
                            precision={2}
                            prefix={<RiseOutlined />} 
                        />
                    </Col>
                    <Col span={12}>
                        <Statistic 
                            title="Giá trị trung bình/giỏ hàng" 
                            value={cartStats.averageCartValue?.toLocaleString('vi-VN') + 'đ'} 
                            prefix={<DollarOutlined />} 
                        />
                    </Col>
                </Row>

                <Divider>Top sản phẩm phổ biến</Divider>
                
                {cartStats.topProducts && cartStats.topProducts.length > 0 ? (
                    <Table
                        dataSource={cartStats.topProducts}
                        rowKey="id"
                        pagination={false}
                        columns={[
                            {
                                title: 'Sản phẩm',
                                dataIndex: 'name',
                                key: 'name',
                                render: (name, record) => (
                                    <Space>
                                        {record.image && (
                                            <img 
                                                src={record.image} 
                                                alt={name} 
                                                style={{ width: 40, height: 40, objectFit: 'cover' }} 
                                            />
                                        )}
                                        <span>{name}</span>
                                    </Space>
                                ),
                            },
                            {
                                title: 'Số lượng',
                                dataIndex: 'totalQuantity',
                                key: 'totalQuantity',
                            },
                            {
                                title: 'Số giỏ hàng',
                                dataIndex: 'cartCount',
                                key: 'cartCount',
                            },
                        ]}
                    />
                ) : (
                    <Text>Không có dữ liệu</Text>
                )}
            </Modal>
        );
    };

    return (
        <div>
            <Card
                title={
                    <Space>
                        <ShoppingCartOutlined />
                        <span>Quản lý giỏ hàng</span>
                    </Space>
                }
                extra={
                    <Button
                        type="primary"
                        icon={<AreaChartOutlined />}
                        onClick={handleViewStats}
                    >
                        Xem thống kê
                    </Button>
                }
            >
                <Table
                    columns={columns}
                    dataSource={adminCarts}
                    rowKey="sessionId"
                    loading={loading}
                    pagination={{
                        current: pagination.current,
                        pageSize: pagination.pageSize,
                        total: pagination.total,
                        onChange: (page, pageSize) => {
                            fetchAllCarts(page, pageSize);
                        },
                    }}
                    expandable={{
                        expandedRowRender: (record) => (
                            <Collapse>
                                <Panel header="Sản phẩm trong giỏ hàng" key="1">
                                    <Table
                                        dataSource={record.items}
                                        rowKey="id"
                                        pagination={false}
                                        columns={[
                                            {
                                                title: 'Sản phẩm',
                                                dataIndex: 'product',
                                                key: 'product',
                                                render: (product) => (
                                                    <Space>
                                                        {product?.image && (
                                                            <img 
                                                                src={product.image} 
                                                                alt={product.name} 
                                                                style={{ width: 40, height: 40, objectFit: 'cover' }} 
                                                            />
                                                        )}
                                                        <span>{product?.name}</span>
                                                    </Space>
                                                ),
                                            },
                                            {
                                                title: 'Giá',
                                                dataIndex: 'product',
                                                key: 'price',
                                                render: (product) => product?.price ? `${Math.round(product.price).toLocaleString('vi-VN')} VND` : '0 VND',
                                            },
                                            {
                                                title: 'Số lượng',
                                                dataIndex: 'quantity',
                                                key: 'quantity',
                                            },
                                            {
                                                title: 'Thành tiền',
                                                dataIndex: 'total',
                                                key: 'total',
                                                render: (total) => total ? `${Math.round(total).toLocaleString('vi-VN')} VND` : '0 VND',
                                            },
                                        ]}
                                    />
                                </Panel>
                            </Collapse>
                        ),
                    }}
                />
            </Card>

            {renderCartStats()}

            <CartDetailsModal
                open={isDetailsModalOpen}
                onCancel={() => {
                    setDetailsModalOpen(false);
                    setSelectedCart(null);
                }}
                cart={selectedCart}
                onDelete={handleDeleteCart}
            />
        </div>
    );
};

export default AdminCarts;