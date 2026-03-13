import React from "react";
import {
  Modal,
  Descriptions,
  Table,
  Tag,
  Divider,
  Button,
  Space,
  Popconfirm,
} from "antd";
import useOrderStore from "../../store/orderStore";

const OrderDetailsModal = ({ open, onCancel, order, onStatusUpdate }) => {
  if (!order) return null;

  const { updateOrderStatus, cancelOrder, getStatusCode, getStatusLabel } = useOrderStore();

  const statusColors = {
    pending: "gold",
    processing: "blue",
    shipped: "cyan",
    delivered: "green",
    cancelled: "red",
  };

  const handleStatusChange = async (newStatus) => {
    try {
      await updateOrderStatus(order.id, newStatus);
      if (onStatusUpdate) {
        onStatusUpdate();
      }
    } catch (error) {
      console.error("Failed to update order status:", error);
    }
  };

  const handleCancel = async () => {
    try {
      await cancelOrder(order.id);
      if (onStatusUpdate) {
        onStatusUpdate();
      }
    } catch (error) {
      console.error("Failed to cancel order:", error);
    }
  };

  const currentStatus = getStatusCode(order.status);
  const statusLabel = getStatusLabel(order.status);

  const renderStatusActions = () => {
    if (currentStatus === "delivered" || currentStatus === "cancelled") {
      return null;
    }

    return (
      <>
        <Divider>Thao tác</Divider>
        <div style={{ textAlign: "center", marginBottom: 16 }}>
          <Space>
            {currentStatus === "pending" && (
              <>
                <Button
                  type="primary"
                  onClick={() => handleStatusChange("processing")}
                >
                  Chuyển sang Đang xử lý
                </Button>
                <Popconfirm
                  title="Hủy đơn hàng"
                  description="Bạn có chắc chắn muốn hủy đơn hàng này?"
                  onConfirm={handleCancel}
                  okText="Có"
                  cancelText="Không"
                  okButtonProps={{ danger: true }}
                >
                  <Button danger>Hủy đơn hàng</Button>
                </Popconfirm>
              </>
            )}
            {currentStatus === "processing" && (
              <>
                <Button
                  type="primary"
                  onClick={() => handleStatusChange("shipped")}
                >
                  Chuyển sang Đã giao cho vận chuyển
                </Button>
                <Popconfirm
                  title="Hủy đơn hàng"
                  description="Bạn có chắc chắn muốn hủy đơn hàng này?"
                  onConfirm={handleCancel}
                  okText="Có"
                  cancelText="Không"
                  okButtonProps={{ danger: true }}
                >
                  <Button danger>Hủy đơn hàng</Button>
                </Popconfirm>
              </>
            )}
            {currentStatus === "shipped" && (
              <>
                <Button
                  type="primary"
                  onClick={() => handleStatusChange("delivered")}
                >
                  Chuyển sang Đã giao hàng
                </Button>
                <Popconfirm
                  title="Hủy đơn hàng"
                  description="Bạn có chắc chắn muốn hủy đơn hàng này?"
                  onConfirm={handleCancel}
                  okText="Có"
                  cancelText="Không"
                  okButtonProps={{ danger: true }}
                >
                  <Button danger>Hủy đơn hàng</Button>
                </Popconfirm>
              </>
            )}
          </Space>
        </div>
      </>
    );
  };

  const columns = [
    {
      title: "Sản phẩm",
      dataIndex: "product",
      key: "product",
      render: (product) =>
        product ? (
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <img
              src={product.image}
              alt={product.name}
              style={{ width: 50, height: 50, objectFit: "cover" }}
            />
            <span>{product.name}</span>
          </div>
        ) : null,
    },
    {
      title: 'Đơn giá',
      dataIndex: 'price',
      key: 'price',
      render: (price) => price ? `${Math.round(price).toLocaleString('vi-VN')} VND` : '0 VND',
    },
    {
      title: "Số lượng",
      dataIndex: "quantity",
      key: "quantity",
      render: (quantity) => quantity || 0,
    },
    {
      title: 'Thành tiền',
      dataIndex: 'total',
      key: 'total',
      render: (total) => total ? `${Math.round(total).toLocaleString('vi-VN')} VND` : '0 VND',
    },
  ];

  const shipping = order.shipping || {};
  const invoice = order.invoice || {};
  const summary = order.summary || {};

  return (
    <Modal
      open={open}
      onCancel={onCancel}
      title="Chi tiết đơn hàng"
      width={800}
      footer={null}
    >
      <Descriptions column={2} bordered>
        <Descriptions.Item label="Mã đơn hàng" span={2}>
          #{order.id || ""}
        </Descriptions.Item>
        <Descriptions.Item label="Trạng thái" span={2}>
          <Tag color={statusColors[currentStatus] || "default"}>
            {statusLabel}
          </Tag>
        </Descriptions.Item>
        <Descriptions.Item label="Phương thức thanh toán" span={2}>
          {order.paymentMethod === "COD"
            ? "Thanh toán khi nhận hàng"
            : order.paymentMethod === "BANK_TRANSFER"
            ? "Chuyển khoản ngân hàng"
            : order.paymentMethod === "MOMO"
            ? "Ví điện tử MoMo"
            : order.paymentMethod || "N/A"}
        </Descriptions.Item>
      </Descriptions>

      {renderStatusActions()}

      <Divider>Thông tin giao hàng</Divider>
      <Descriptions column={2} bordered>
        <Descriptions.Item label="Người nhận">
          {shipping.name || "N/A"}
        </Descriptions.Item>
        <Descriptions.Item label="Số điện thoại">
          {shipping.phone || "N/A"}
        </Descriptions.Item>
        <Descriptions.Item label="Địa chỉ" span={2}>
          {shipping.address || "N/A"}
        </Descriptions.Item>
        {shipping.note && (
          <Descriptions.Item label="Ghi chú" span={2}>
            {shipping.note}
          </Descriptions.Item>
        )}
      </Descriptions>

      <Divider>Thông tin xuất hóa đơn</Divider>
      <Descriptions column={2} bordered>
        <Descriptions.Item label="Tên đơn vị">
          {invoice.name || "N/A"}
        </Descriptions.Item>
        <Descriptions.Item label="Số điện thoại">
          {invoice.phone || "N/A"}
        </Descriptions.Item>
        <Descriptions.Item label="Email">
          {invoice.email || "N/A"}
        </Descriptions.Item>
        <Descriptions.Item label="Địa chỉ" span={2}>
          {invoice.address || "N/A"}
        </Descriptions.Item>
      </Descriptions>

      <Divider>Chi tiết sản phẩm</Divider>
      <Table
        columns={columns}
        dataSource={order.items || []}
        pagination={false}
        rowKey="id"
      />

      <Divider>Tổng cộng</Divider>
      <Descriptions column={1} bordered>
        <Descriptions.Item label="Tổng tiền hàng">
          {(summary.subtotal || 0).toLocaleString("vi-VN")} VND
        </Descriptions.Item>
        <Descriptions.Item label="Phí vận chuyển">
          {(summary.shippingFee || 0).toLocaleString("vi-VN")} VND
        </Descriptions.Item>
        <Descriptions.Item label="Tổng cộng">
          <strong>{Math.round(summary.total || 0).toLocaleString("vi-VN")} VND</strong>
        </Descriptions.Item>
      </Descriptions>
    </Modal>
  );
};

export default OrderDetailsModal;
