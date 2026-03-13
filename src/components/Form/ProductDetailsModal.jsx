import React, { useState, useEffect } from 'react';
import {
    Modal, Descriptions, Image, Tag, Space, Button, Tabs, Table,
    Row, Col, Card, Statistic, Divider, Typography, List, Avatar,
    Tooltip, Badge, Alert, Carousel, Rate, Progress
} from 'antd';
import {
    EditOutlined, DeleteOutlined, EyeOutlined, StarOutlined,
    ShoppingCartOutlined, DollarOutlined, StockOutlined,
    CalendarOutlined, UserOutlined, TagOutlined, InfoCircleOutlined,
    StarFilled, CameraOutlined
} from '@ant-design/icons';
import useProductStore from '../../store/productStore';

const { TabPane } = Tabs;
const { Title, Text, Paragraph } = Typography;

const ProductDetailsModal = ({ open, onCancel, productId, onEdit, onDelete }) => {
    const [loading, setLoading] = useState(false);
    const { 
        productDetails, 
        productImages, 
        stockInfo,
        fetchProductDetails, 
        fetchStockInfo,
        clearProductDetails 
    } = useProductStore();

    useEffect(() => {
        if (open && productId) {
            loadProductDetails();
        } else if (!open) {
            clearProductDetails();
        }
    }, [open, productId]);

    const loadProductDetails = async () => {
        setLoading(true);
        try {
            await Promise.all([
                fetchProductDetails(productId),
                fetchStockInfo(productId)
            ]);
        } catch (error) {
            console.error('Error loading product details:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = () => {
        onEdit(productDetails);
        onCancel();
    };

    const handleDelete = () => {
        onDelete(productDetails);
        onCancel();
    };

    const renderBasicInfo = () => (
        <Descriptions bordered column={2}>
            <Descriptions.Item label="ID" span={1}>
                {productDetails?.id}
            </Descriptions.Item>
            <Descriptions.Item label="SKU" span={1}>
                {productDetails?.sku || 'Chưa có'}
            </Descriptions.Item>
            <Descriptions.Item label="Tên sản phẩm" span={2}>
                <Title level={4} style={{ margin: 0 }}>
                    {productDetails?.name}
                </Title>
            </Descriptions.Item>
            <Descriptions.Item label="Thương hiệu">
                <Tag color="blue">{productDetails?.brand || 'Chưa có'}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Model">
                {productDetails?.model || 'Chưa có'}
            </Descriptions.Item>
            <Descriptions.Item label="Danh mục">
                <Tag color="green">{productDetails?.categoryName}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Trạng thái">
                <Tag color={productDetails?.isActive ? 'green' : 'red'}>
                    {productDetails?.isActive ? 'Đang bán' : 'Ngừng bán'}
                </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Giá bán" span={1}>
                <Text strong style={{ fontSize: 18, color: '#f50' }}>
                    {productDetails?.price?.toLocaleString('vi-VN')}đ
                </Text>
            </Descriptions.Item>
            <Descriptions.Item label="Tồn kho" span={1}>
                <Badge 
                    count={productDetails?.stock} 
                    showZero 
                    style={{ 
                        backgroundColor: productDetails?.stock > 10 ? '#52c41a' : 
                                       productDetails?.stock > 0 ? '#faad14' : '#f5222d' 
                    }} 
                />
            </Descriptions.Item>
            <Descriptions.Item label="Mô tả" span={2}>
                <Paragraph ellipsis={{ rows: 3, expandable: true }}>
                    {productDetails?.description}
                </Paragraph>
            </Descriptions.Item>
            {productDetails?.weight && (
                <Descriptions.Item label="Trọng lượng">
                    {productDetails.weight} kg
                </Descriptions.Item>
            )}
            {productDetails?.dimensions && (
                <Descriptions.Item label="Kích thước">
                    {productDetails.dimensions}
                </Descriptions.Item>
            )}
            {productDetails?.color && (
                <Descriptions.Item label="Màu sắc">
                    <Tag>{productDetails.color}</Tag>
                </Descriptions.Item>
            )}
            {productDetails?.material && (
                <Descriptions.Item label="Chất liệu">
                    {productDetails.material}
                </Descriptions.Item>
            )}
            {productDetails?.warranty && (
                <Descriptions.Item label="Bảo hành">
                    <Tag color="orange">{productDetails.warranty}</Tag>
                </Descriptions.Item>
            )}
            <Descriptions.Item label="Ngày tạo">
                {productDetails?.createdAt ? new Date(productDetails.createdAt).toLocaleString('vi-VN') : 'N/A'}
            </Descriptions.Item>
            <Descriptions.Item label="Cập nhật cuối">
                {productDetails?.updatedAt ? new Date(productDetails.updatedAt).toLocaleString('vi-VN') : 'N/A'}
            </Descriptions.Item>
        </Descriptions>
    );

    const renderImages = () => (
        <div>
            {/* Main Image Display */}
            <div style={{ marginBottom: 24 }}>
                <div style={{ textAlign: 'center', marginBottom: 16 }}>
                    <Image
                        src={productDetails?.image}
                        alt={`${productDetails?.name} - Main Image`}
                        style={{
                            maxWidth: '400px',
                            maxHeight: '400px',
                            objectFit: 'contain',
                            border: '2px solid #1890ff',
                            borderRadius: '8px'
                        }}
                        fallback="/placeholder-image.png"
                    />
                    <div style={{ marginTop: 8 }}>
                        <Tag color="blue" icon={<StarFilled />}>Hình ảnh chính</Tag>
                    </div>
                </div>
            </div>

            {/* Additional Images */}
            {productImages && productImages.length > 0 ? (
                <div>
                    <Divider>Hình ảnh bổ sung ({productImages.length})</Divider>
                    
                    {/* Carousel View */}
                    <div style={{ marginBottom: 24 }}>
                        <Carousel autoplay dots={{ position: 'bottom' }}>
                            {productImages.map((image, index) => (
                                <div key={index}>
                                    <div style={{ 
                                        height: 300, 
                                        display: 'flex', 
                                        justifyContent: 'center', 
                                        alignItems: 'center',
                                        backgroundColor: '#f5f5f5',
                                        borderRadius: 8
                                    }}>
                                        <Image
                                            src={image.imageUrl}
                                            alt={image.altText || `Product image ${index + 1}`}
                                            style={{
                                                maxWidth: '100%',
                                                maxHeight: '100%',
                                                objectFit: 'contain'
                                            }}
                                            fallback="/placeholder-image.png"
                                        />
                                    </div>
                                    <div style={{ textAlign: 'center', marginTop: 8 }}>
                                        <Text type="secondary">{image.altText}</Text>
                                        {image.isMain && (
                                            <Tag color="gold" style={{ marginLeft: 8 }}>
                                                <StarFilled /> Chính
                                            </Tag>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </Carousel>
                    </div>
                    
                    {/* Grid View */}
                    <Row gutter={[16, 16]}>
                        {productImages.map((image, index) => (
                            <Col xs={12} sm={8} md={6} lg={4} key={index}>
                                <Card
                                    size="small"
                                    hoverable
                                    cover={
                                        <div style={{ position: 'relative', height: 120 }}>
                                            <Image
                                                src={image.imageUrl}
                                                alt={image.altText}
                                                style={{ 
                                                    width: '100%',
                                                    height: '100%',
                                                    objectFit: 'cover' 
                                                }}
                                                fallback="/placeholder-image.png"
                                            />
                                            {image.isMain && (
                                                <div style={{
                                                    position: 'absolute',
                                                    top: 4,
                                                    right: 4,
                                                    backgroundColor: '#faad14',
                                                    borderRadius: '50%',
                                                    padding: 4,
                                                    boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                                                }}>
                                                    <StarFilled style={{ color: 'white', fontSize: 12 }} />
                                                </div>
                                            )}
                                            <div style={{
                                                position: 'absolute',
                                                bottom: 4,
                                                left: 4,
                                                backgroundColor: 'rgba(0,0,0,0.7)',
                                                color: 'white',
                                                padding: '2px 6px',
                                                borderRadius: 4,
                                                fontSize: 11
                                            }}>
                                                #{image.displayOrder + 1}
                                            </div>
                                        </div>
                                    }
                                    bodyStyle={{ padding: 8 }}
                                >
                                    <Card.Meta
                                        description={
                                            <div>
                                                <Text 
                                                    style={{ 
                                                        fontSize: 12,
                                                        display: 'block',
                                                        marginBottom: 4
                                                    }}
                                                    ellipsis={{ tooltip: image.altText }}
                                                >
                                                    {image.altText || 'Không có mô tả'}
                                                </Text>
                                                <div style={{ 
                                                    display: 'flex', 
                                                    justifyContent: 'space-between', 
                                                    alignItems: 'center' 
                                                }}>
                                                    <Text type="secondary" style={{ fontSize: 10 }}>
                                                        Thứ tự: {image.displayOrder + 1}
                                                    </Text>
                                                    <div>
                                                        {image.isMain && (
                                                            <Tag size="small" color="gold">Chính</Tag>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        }
                                    />
                                </Card>
                            </Col>
                        ))}
                    </Row>

                    {/* Image Management Summary */}
                    <Card size="small" title="Thông tin quản lý hình ảnh" style={{ marginTop: 16 }}>
                        <Row gutter={16}>
                            <Col span={6}>
                                <Statistic
                                    title="Tổng số hình"
                                    value={productImages.length + 1} // +1 for main image
                                    prefix={<CameraOutlined />}
                                />
                            </Col>
                            <Col span={6}>
                                <Statistic
                                    title="Hình bổ sung"
                                    value={productImages.length}
                                    valueStyle={{ color: '#1890ff' }}
                                />
                            </Col>
                            <Col span={6}>
                                <Statistic
                                    title="Có mô tả"
                                    value={productImages.filter(img => img.altText && img.altText.trim()).length}
                                    valueStyle={{ color: '#52c41a' }}
                                />
                            </Col>
                            <Col span={6}>
                                <Statistic
                                    title="Chưa có mô tả"
                                    value={productImages.filter(img => !img.altText || !img.altText.trim()).length}
                                    valueStyle={{ color: '#faad14' }}
                                />
                            </Col>
                        </Row>
                    </Card>
                </div>
            ) : (
                <div>
                    <Divider>Hình ảnh bổ sung</Divider>
                    <div style={{ textAlign: 'center', padding: 40 }}>
                        <CameraOutlined style={{ fontSize: 48, color: '#d9d9d9', marginBottom: 16 }} />
                        <div style={{ color: '#999', marginBottom: 8 }}>
                            Chưa có hình ảnh bổ sung
                        </div>
                        <Text type="secondary" style={{ fontSize: 12 }}>
                            Chỉ có hình ảnh chính được hiển thị
                        </Text>
                    </div>
                </div>
            )}
        </div>
    );

    const renderSpecifications = () => (
        <div>
            {productDetails?.specifications && Object.keys(productDetails.specifications).length > 0 ? (
                <Table
                    dataSource={Object.entries(productDetails.specifications).map(([key, value], index) => ({
                        key: index,
                        specification: key,
                        value: value
                    }))}
                    columns={[
                        {
                            title: 'Thông số',
                            dataIndex: 'specification',
                            key: 'specification',
                            width: '40%',
                            render: (text) => <Text strong>{text}</Text>
                        },
                        {
                            title: 'Giá trị',
                            dataIndex: 'value',
                            key: 'value',
                        }
                    ]}
                    pagination={false}
                    size="small"
                />
            ) : (
                <Alert
                    message="Chưa có thông số kỹ thuật"
                    type="info"
                    showIcon
                />
            )}

            {productDetails?.features && productDetails.features.length > 0 && (
                <div style={{ marginTop: 24 }}>
                    <Title level={5}>Tính năng nổi bật</Title>
                    <List
                        dataSource={productDetails.features}
                        renderItem={(feature, index) => (
                            <List.Item>
                                <List.Item.Meta
                                    avatar={<Avatar size="small" style={{ backgroundColor: '#1890ff' }}>{index + 1}</Avatar>}
                                    description={feature}
                                />
                            </List.Item>
                        )}
                    />
                </div>
            )}
        </div>
    );

    const renderStockInfo = () => (
        <div>
            {stockInfo ? (
                <div>
                    <Row gutter={16} style={{ marginBottom: 24 }}>
                        <Col span={6}>
                            <Statistic
                                title="Tổng tồn kho"
                                value={stockInfo.totalStock}
                                prefix={<StockOutlined />}
                                valueStyle={{ color: '#1890ff' }}
                            />
                        </Col>
                        <Col span={6}>
                            <Statistic
                                title="Trong giỏ hàng"
                                value={stockInfo.inCarts}
                                prefix={<ShoppingCartOutlined />}
                                valueStyle={{ color: '#faad14' }}
                            />
                        </Col>
                        <Col span={6}>
                            <Statistic
                                title="Có thể bán"
                                value={stockInfo.availableStock}
                                prefix={<DollarOutlined />}
                                valueStyle={{ color: stockInfo.availableStock > 0 ? '#52c41a' : '#f5222d' }}
                            />
                        </Col>
                        <Col span={6}>
                            <div style={{ textAlign: 'center' }}>
                                <Text type="secondary">Trạng thái</Text>
                                <div>
                                    <Tag color={stockInfo.isAvailable ? 'green' : 'red'} style={{ marginTop: 8 }}>
                                        {stockInfo.isAvailable ? 'Còn hàng' : 'Hết hàng'}
                                    </Tag>
                                </div>
                            </div>
                        </Col>
                    </Row>

                    <Card size="small" title="Phân tích tồn kho">
                        <div style={{ marginBottom: 16 }}>
                            <Text>Tỷ lệ hàng có sẵn</Text>
                            <Progress
                                percent={Math.round((stockInfo.availableStock / stockInfo.totalStock) * 100)}
                                status={stockInfo.availableStock > 0 ? 'active' : 'exception'}
                                strokeColor={{
                                    '0%': '#108ee9',
                                    '100%': '#87d068',
                                }}
                            />
                        </div>
                        
                        {stockInfo.totalStock > 0 && (
                            <div>
                                <Text>Tỷ lệ hàng trong giỏ</Text>
                                <Progress
                                    percent={Math.round((stockInfo.inCarts / stockInfo.totalStock) * 100)}
                                    strokeColor="#faad14"
                                />
                            </div>
                        )}
                    </Card>
                </div>
            ) : (
                <Alert
                    message="Không thể tải thông tin tồn kho"
                    type="warning"
                    showIcon
                />
            )}
        </div>
    );

    const renderSEOInfo = () => (
        <div>
            <Descriptions bordered column={1}>
                <Descriptions.Item label="Meta Title">
                    {productDetails?.metaTitle || (
                        <Text type="secondary">Chưa có meta title</Text>
                    )}
                </Descriptions.Item>
                <Descriptions.Item label="Meta Description">
                    {productDetails?.metaDescription || (
                        <Text type="secondary">Chưa có meta description</Text>
                    )}
                </Descriptions.Item>
                <Descriptions.Item label="Tags">
                    {productDetails?.tags ? (
                        <div>
                            {productDetails.tags.split(',').map((tag, index) => (
                                <Tag key={index} color="blue" style={{ marginBottom: 4 }}>
                                    {tag.trim()}
                                </Tag>
                            ))}
                        </div>
                    ) : (
                        <Text type="secondary">Chưa có tags</Text>
                    )}
                </Descriptions.Item>
            </Descriptions>

            <Card size="small" title="Đánh giá SEO" style={{ marginTop: 16 }}>
                <div style={{ marginBottom: 8 }}>
                    <Text>Meta Title: </Text>
                    <Tag color={productDetails?.metaTitle ? 'green' : 'red'}>
                        {productDetails?.metaTitle ? 'Có' : 'Thiếu'}
                    </Tag>
                    {productDetails?.metaTitle && (
                        <Text type="secondary">
                            ({productDetails.metaTitle.length}/60 ký tự)
                        </Text>
                    )}
                </div>
                <div style={{ marginBottom: 8 }}>
                    <Text>Meta Description: </Text>
                    <Tag color={productDetails?.metaDescription ? 'green' : 'red'}>
                        {productDetails?.metaDescription ? 'Có' : 'Thiếu'}
                    </Tag>
                    {productDetails?.metaDescription && (
                        <Text type="secondary">
                            ({productDetails.metaDescription.length}/160 ký tự)
                        </Text>
                    )}
                </div>
                <div>
                    <Text>Tags: </Text>
                    <Tag color={productDetails?.tags ? 'green' : 'orange'}>
                        {productDetails?.tags ? 'Có' : 'Nên thêm'}
                    </Tag>
                </div>
            </Card>
        </div>
    );

    return (
        <Modal
            title={
                <Space>
                    <InfoCircleOutlined />
                    <span>Chi tiết sản phẩm</span>
                    {productDetails?.name && (
                        <Text type="secondary">- {productDetails.name}</Text>
                    )}
                </Space>
            }
            open={open}
            onCancel={onCancel}
            footer={
                <Space>
                    <Button onClick={onCancel}>
                        Đóng
                    </Button>
                    {productDetails && (
                        <>
                            <Button 
                                type="primary" 
                                icon={<EditOutlined />}
                                onClick={handleEdit}
                            >
                                Chỉnh sửa
                            </Button>
                            <Button 
                                danger 
                                icon={<DeleteOutlined />}
                                onClick={handleDelete}
                            >
                                Xóa
                            </Button>
                        </>
                    )}
                </Space>
            }
            width={1000}
            style={{ top: 20 }}
            loading={loading}
        >
            {productDetails && (
                <Tabs defaultActiveKey="basic" type="card">
                    <TabPane tab="Thông tin cơ bản" key="basic">
                        {renderBasicInfo()}
                    </TabPane>
                    
                    <TabPane tab="Hình ảnh" key="images">
                        {renderImages()}
                    </TabPane>
                    
                    <TabPane tab="Thông số & Tính năng" key="specifications">
                        {renderSpecifications()}
                    </TabPane>
                    
                    <TabPane tab="Tồn kho" key="stock">
                        {renderStockInfo()}
                    </TabPane>
                    
                    <TabPane tab="SEO" key="seo">
                        {renderSEOInfo()}
                    </TabPane>
                </Tabs>
            )}
        </Modal>
    );
};

export default ProductDetailsModal; 