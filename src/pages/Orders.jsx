import React, { useEffect, useState } from 'react';
import { Table, Card, Button, Space, Tag, Select, Modal, message } from 'antd';
import useOrderStore from '../store/orderStore';
import OrderDetailsModal from '../components/Form/OrderDetailsModal';

const Orders = () => {
    const [selectedStatus, setSelectedStatus] = useState('');
    const [viewingOrder, setViewingOrder] = useState(null);
    const [isDetailsModalOpen, setDetailsModalOpen] = useState(false);

    const {
        orders,
        orderStatuses,
        loading,
        pagination,
        fetchOrders,
        fetchOrderStatuses,
        updateOrderStatus,
        cancelOrder,
        getStatusCode,
        getStatusLabel
    } = useOrderStore();

    useEffect(() => {
        fetchOrders(1, 10, selectedStatus);
        fetchOrderStatuses();
    }, [fetchOrders, fetchOrderStatuses, selectedStatus]);

    const handleStatusChange = async (orderId, newStatus) => {
        try {
            await updateOrderStatus(orderId, newStatus);
            fetchOrders(pagination.current, pagination.pageSize, selectedStatus);
        } catch (error) {
            console.error('Failed to update order status:', error);
        }
    };

    const handleCancelOrder = (orderId) => {
        Modal.confirm({
            title: 'Hủy đơn hàng',
            content: 'Bạn có chắc chắn muốn hủy đơn hàng này?',
            okText: 'Có',
            okType: 'danger',
            cancelText: 'Không',
            onOk: async () => {
                try {
                    await cancelOrder(orderId);
                    fetchOrders(pagination.current, pagination.pageSize, selectedStatus);
                } catch (error) {
                    console.error('Failed to cancel order:', error);
                }
            }
        });
    };

    const handleViewDetails = (order) => {
        setViewingOrder(order);
        setDetailsModalOpen(true);
    };

    const handleModalStatusUpdate = () => {
        fetchOrders(pagination.current, pagination.pageSize, selectedStatus);
    };

    const statusColors = {
        pending: 'gold',
        processing: 'blue',
        shipped: 'cyan',
        delivered: 'green',
        cancelled: 'red'
    };

    const columns = [
        {
            title: 'ID',
            dataIndex: 'id',
            key: 'id',
            width: 80,
        },
        {
            title: 'Trạng thái',
            dataIndex: 'status',
            key: 'status',
            render: (status) => {
                const statusCode = getStatusCode(status);
                const statusLabel = getStatusLabel(status);
                return (
                    <Tag color={statusColors[statusCode] || 'default'}>
                        {statusLabel}
                    </Tag>
                );
            },
        },
        {
            title: 'Người nhận',
            dataIndex: 'shipping',
            key: 'receiver',
            render: (shipping) => shipping ? (
                <div>
                    <div>{shipping.name}</div>
                    <div>{shipping.phone}</div>
                </div>
            ) : null,
        },
        {
            title: 'Tổng tiền',
            dataIndex: 'summary',
            key: 'total',
            render: (summary) => summary ? (
                <span>{Math.round(summary.total).toLocaleString('vi-VN')} VND</span>
            ) : '0 VND',
        },
        {
            title: 'Ngày tạo',
            dataIndex: 'createdAt',
            key: 'createdAt',
            render: (date) => date ? new Date(date).toLocaleString('vi-VN') : 'N/A',
        },
        {
            title: 'Actions',
            key: 'actions',
            render: (_, record) => {
                const currentStatus = getStatusCode(record.status);
                
                const handleStatusChangeWithConfirm = (newStatus, statusLabel) => {
                    Modal.confirm({
                        title: 'Xác nhận thay đổi trạng thái',
                        content: `Bạn có chắc chắn muốn chuyển đơn hàng #${record.id} sang trạng thái "${statusLabel}"?`,
                        okText: 'Xác nhận',
                        cancelText: 'Hủy',
                        onOk: () => handleStatusChange(record.id, newStatus)
                    });
                };

                const getNextStatusButtons = () => {
                    const buttons = [];
                    
                    switch (currentStatus) {
                        case 'pending':
                            buttons.push(
                                <Button
                                    key="processing"
                                    type="primary"
                                    size="small"
                                    onClick={() => handleStatusChangeWithConfirm('processing', 'Đang xử lý')}
                                >
                                    Xử lý
                                </Button>
                            );
                            break;
                            
                        case 'processing':
                            buttons.push(
                                <Button
                                    key="shipped"
                                    type="primary"
                                    size="small"
                                    onClick={() => handleStatusChangeWithConfirm('shipped', 'Đã giao cho vận chuyển')}
                                >
                                    Giao hàng
                                </Button>
                            );
                            break;
                            
                        case 'shipped':
                            buttons.push(
                                <Button
                                    key="delivered"
                                    type="primary"
                                    size="small"
                                    onClick={() => handleStatusChangeWithConfirm('delivered', 'Đã giao hàng')}
                                >
                                    Hoàn thành
                                </Button>
                            );
                            break;
                    }
                    
                    return buttons;
                };

                return (
                    <Space direction="vertical" size="small" style={{ width: '100%' }}>
                        <Space size="small">
                            <Button
                                type="link"
                                size="small"
                                onClick={() => handleViewDetails(record)}
                            >
                                Chi tiết
                            </Button>
                            
                            {currentStatus !== 'delivered' && currentStatus !== 'cancelled' && (
                                <>
                                    {getNextStatusButtons()}
                                    
                                    {(currentStatus === 'pending' || currentStatus === 'processing' || currentStatus === 'shipped') && (
                                        <Button
                                            danger
                                            size="small"
                                            onClick={() => handleCancelOrder(record.id)}
                                        >
                                            Hủy
                                        </Button>
                                    )}
                                </>
                            )}
                        </Space>
                    </Space>
                );
            },
        },
    ];

    return (
        <div>
            <Card
                title="Quản lý Đơn hàng"
                extra={
                    <Select
                        allowClear
                        style={{ width: 200 }}
                        placeholder="Lọc theo trạng thái"
                        onChange={(value) => setSelectedStatus(value)}
                        value={selectedStatus}
                    >
                        {orderStatuses.length > 0 ? (
                            orderStatuses.map(status => (
                                <Select.Option key={status.status} value={status.status}>
                                    {status.label}
                                </Select.Option>
                            ))
                        ) : (
                            <>
                                <Select.Option value="pending">Chờ xử lý</Select.Option>
                                <Select.Option value="processing">Đang xử lý</Select.Option>
                                <Select.Option value="shipped">Đã giao cho vận chuyển</Select.Option>
                                <Select.Option value="delivered">Đã giao hàng</Select.Option>
                                <Select.Option value="cancelled">Đã hủy</Select.Option>
                            </>
                        )}
                    </Select>
                }
            >
                <Table
                    columns={columns}
                    dataSource={orders}
                    rowKey="id"
                    loading={loading}
                    pagination={{
                        current: pagination.current,
                        pageSize: pagination.pageSize,
                        total: pagination.total,
                        onChange: (page, pageSize) => {
                            fetchOrders(page, pageSize, selectedStatus);
                        },
                    }}
                />
            </Card>

            <OrderDetailsModal
                open={isDetailsModalOpen}
                onCancel={() => {
                    setDetailsModalOpen(false);
                    setViewingOrder(null);
                }}
                order={viewingOrder}
                onStatusUpdate={handleModalStatusUpdate}
            />
        </div>
    );
};

export default Orders;