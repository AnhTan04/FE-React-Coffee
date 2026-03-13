import React, { useState, useEffect, useMemo } from 'react';
import { 
    Table, Card, Button, Input, Space, Modal, message, Tag, Select, 
    Row, Col, Statistic, Dropdown, Menu, Checkbox, Upload, Tooltip,
    InputNumber, Form, Drawer, Descriptions, Badge, Divider, Typography,
    DatePicker, Collapse, Alert
} from 'antd';
import { 
    SearchOutlined, PlusOutlined, EditOutlined, DeleteOutlined,
    BarChartOutlined, DownloadOutlined, UploadOutlined, MoreOutlined,
    EyeOutlined, StockOutlined, FilterOutlined, ReloadOutlined,
    ExportOutlined, ImportOutlined, SettingOutlined, InfoCircleOutlined
} from '@ant-design/icons';
import debounce from 'lodash/debounce';
import ProductForm from '../components/Form/ProductForm';
import ProductDetailsModal from '../components/Form/ProductDetailsModal';
import useProductStore from '../store/productStore';
import useCategoryStore from '../store/categoryStore';

const { RangePicker } = DatePicker;
const { Panel } = Collapse;
const { Text, Title } = Typography;

const Products = () => {
    const [searchText, setSearchText] = useState('');
    const [isModalOpen, setModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [selectedBrand, setSelectedBrand] = useState(null);
    const [priceRange, setPriceRange] = useState([null, null]);
    const [stockFilter, setStockFilter] = useState(null);
    const [statusFilter, setStatusFilter] = useState(null);
    const [selectedRowKeys, setSelectedRowKeys] = useState([]);
    const [isAnalyticsVisible, setAnalyticsVisible] = useState(false);
    const [isStockModalVisible, setStockModalVisible] = useState(false);
    const [isBulkModalVisible, setBulkModalVisible] = useState(false);
    const [isImportModalVisible, setImportModalVisible] = useState(false);
    const [isDetailsModalVisible, setDetailsModalVisible] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [selectedProductId, setSelectedProductId] = useState(null);
    const [bulkForm] = Form.useForm();
    const [stockForm] = Form.useForm();
    const [sortBy, setSortBy] = useState('createdAt');
    const [sortOrder, setSortOrder] = useState('desc');

    const {
        products, loading, pagination, productAnalytics, stockInfo,
        fetchProducts, addProduct, updateProduct, deleteProduct, updateStock,
        fetchProductAnalytics, fetchStockInfo, bulkUpdateProducts, bulkUpdateStock,
        exportProducts, importProducts, fetchProductDetails
    } = useProductStore();

    const { categories, fetchCategories } = useCategoryStore();

    // Get unique brands from products
    const brands = useMemo(() => {
        const uniqueBrands = [...new Set(products.map(p => p.brand).filter(Boolean))];
        return uniqueBrands.map(brand => ({ value: brand, label: brand }));
    }, [products]);

    const debouncedSearch = useMemo(
        () => debounce((value) => {
            fetchProducts(1, pagination.pageSize, {
                search: value,
                categoryId: selectedCategory,
                brand: selectedBrand,
                minPrice: priceRange[0],
                maxPrice: priceRange[1],
                isActive: statusFilter,
                sortBy,
                sortOrder
            });
        }, 300),
        [fetchProducts, pagination.pageSize, selectedCategory, selectedBrand, priceRange, statusFilter, sortBy, sortOrder]
    );

    useEffect(() => {
        fetchCategories();
        fetchProducts(1, 10);
    }, [fetchProducts, fetchCategories]);

    useEffect(() => {
        debouncedSearch(searchText);
    }, [searchText, selectedCategory, selectedBrand, priceRange, statusFilter, sortBy, sortOrder, debouncedSearch]);

    const handleSearch = (e) => {
        setSearchText(e.target.value);
    };

    const handleEdit = (record) => {
        setEditingProduct(record);
        setModalOpen(true);
    };

    const handleAdd = () => {
        setEditingProduct(null);
        setModalOpen(true);
    };

    const handleViewDetails = (record) => {
        setSelectedProductId(record.id);
        setDetailsModalVisible(true);
    };

    const handleFormSubmit = async (values) => {
        try {
            if (editingProduct) {
                const response = await updateProduct(editingProduct.id, values);
                if (response.success) {
                    message.success('Cập nhật sản phẩm thành công');
                    setModalOpen(false);
                }
            } else {
                const response = await addProduct(values);
                if (response.success) {
                    message.success('Thêm sản phẩm thành công');
                    setModalOpen(false);
                }
            }
        } catch (error) {
            message.error('Không thể lưu sản phẩm');
        }
    };

    const handleDelete = (record) => {
        Modal.confirm({
            title: 'Xóa Sản phẩm',
            content: `Bạn có chắc chắn muốn xóa sản phẩm "${record.name}"?`,
            okText: 'Có',
            okType: 'danger',
            cancelText: 'Không',
            onOk: async () => {
                try {
                    const response = await deleteProduct(record.id);
                    if (response.success) {
                        message.success('Xóa sản phẩm thành công');
                    }
                } catch (error) {
                    message.error('Không thể xóa sản phẩm');
                }
            }
        });
    };

    const handleViewStock = async (record) => {
        setSelectedProduct(record);
        const stockData = await fetchStockInfo(record.id);
        if (stockData) {
            setStockModalVisible(true);
        }
    };

    const handleUpdateStock = async (values) => {
        try {
            const response = await updateStock(selectedProduct.id, values.quantity);
            if (response.success) {
                message.success('Cập nhật tồn kho thành công');
                setStockModalVisible(false);
                stockForm.resetFields();
            }
        } catch (error) {
            message.error('Không thể cập nhật tồn kho');
        }
    };

    const handleBulkUpdate = async (values) => {
        try {
            const response = await bulkUpdateProducts(selectedRowKeys, values);
            if (response.success) {
                message.success(`Cập nhật thành công ${selectedRowKeys.length} sản phẩm`);
                setBulkModalVisible(false);
                setSelectedRowKeys([]);
                bulkForm.resetFields();
            }
        } catch (error) {
            message.error('Không thể cập nhật hàng loạt');
        }
    };

    const handleViewAnalytics = async () => {
        const analytics = await fetchProductAnalytics('30days');
        if (analytics) {
            setAnalyticsVisible(true);
        }
    };

    const handleExport = async (format = 'csv') => {
        const success = await exportProducts(format, {
            includeImages: true,
            categoryId: selectedCategory,
            brand: selectedBrand
        });
        if (success) {
            message.success('Xuất dữ liệu thành công');
        }
    };

    const handleImport = async (file) => {
        try {
            const response = await importProducts(file, {
                updateExisting: true,
                skipErrors: false
            });
            if (response.success) {
                message.success(`Nhập thành công ${response.data.imported} sản phẩm`);
                setImportModalVisible(false);
            }
        } catch (error) {
            message.error('Không thể nhập dữ liệu');
        }
    };

    const resetFilters = () => {
        setSearchText('');
        setSelectedCategory(null);
        setSelectedBrand(null);
        setPriceRange([null, null]);
        setStockFilter(null);
        setStatusFilter(null);
        setSortBy('createdAt');
        setSortOrder('desc');
        fetchProducts(1, pagination.pageSize);
    };

    const rowSelection = {
        selectedRowKeys,
        onChange: setSelectedRowKeys,
        selections: [
            Table.SELECTION_ALL,
            Table.SELECTION_INVERT,
            Table.SELECTION_NONE,
        ],
    };

    const moreMenu = (
        <Menu>
            <Menu.Item key="analytics" icon={<BarChartOutlined />} onClick={handleViewAnalytics}>
                Xem phân tích
            </Menu.Item>
            <Menu.Item key="export-csv" icon={<ExportOutlined />} onClick={() => handleExport('csv')}>
                Xuất CSV
            </Menu.Item>
            <Menu.Item key="export-excel" icon={<ExportOutlined />} onClick={() => handleExport('xlsx')}>
                Xuất Excel
            </Menu.Item>
            <Menu.Item key="import" icon={<ImportOutlined />} onClick={() => setImportModalVisible(true)}>
                Nhập dữ liệu
            </Menu.Item>
            <Menu.Divider />
            <Menu.Item key="bulk-update" icon={<SettingOutlined />} onClick={() => setBulkModalVisible(true)} disabled={selectedRowKeys.length === 0}>
                Cập nhật hàng loạt ({selectedRowKeys.length})
            </Menu.Item>
        </Menu>
    );

    const columns = [
        {
            title: 'ID',
            dataIndex: 'id',
            key: 'id',
            width: 80,
            sorter: true,
        },
        {
            title: 'Hình ảnh',
            dataIndex: 'image',
            key: 'image',
            width: 80,
            render: (image, record) => (
                <img
                    src={image}
                    alt={record.name}
                    style={{
                        width: 50,
                        height: 50,
                        objectFit: 'cover',
                        borderRadius: 4
                    }}
                    onError={(e) => {
                        e.target.src = '/placeholder-image.png';
                    }}
                />
            ),
        },
        {
            title: 'Tên sản phẩm',
            dataIndex: 'name',
            key: 'name',
            ellipsis: true,
            sorter: true,
            render: (name, record) => (
                <div>
                    <div style={{ fontWeight: 500 }}>{name}</div>
                    {record.brand && <Text type="secondary" style={{ fontSize: 12 }}>{record.brand}</Text>}
                    {record.sku && <Text type="secondary" style={{ fontSize: 12, display: 'block' }}>SKU: {record.sku}</Text>}
                </div>
            ),
        },
        {
            title: 'Danh mục',
            dataIndex: 'categoryName',
            key: 'categoryName',
            width: 120,
            filters: categories.map(cat => ({ text: cat.name, value: cat.id })),
            onFilter: (value, record) => record.categoryId === value,
        },
        {
            title: 'Giá',
            dataIndex: 'price',
            key: 'price',
            width: 120,
            sorter: true,
            render: (price) => (
                <Text strong style={{ color: '#f50' }}>
                    {price.toLocaleString('vi-VN')}đ
                </Text>
            ),
        },
        {
            title: 'Tồn kho',
            dataIndex: 'stock',
            key: 'stock',
            width: 100,
            sorter: true,
            render: (stock, record) => (
                <div>
                    <Badge 
                        count={stock} 
                        showZero 
                        style={{ 
                            backgroundColor: stock > 10 ? '#52c41a' : stock > 0 ? '#faad14' : '#f5222d' 
                        }} 
                    />
                    <Button 
                        type="link" 
                        size="small" 
                        icon={<EyeOutlined />}
                        onClick={() => handleViewStock(record)}
                    />
                </div>
            ),
        },
        {
            title: 'Trạng thái',
            dataIndex: 'isActive',
            key: 'isActive',
            width: 100,
            filters: [
                { text: 'Đang bán', value: true },
                { text: 'Ngừng bán', value: false },
            ],
            onFilter: (value, record) => record.isActive === value,
            render: (isActive) => (
                <Tag color={isActive ? 'green' : 'red'}>
                    {isActive ? 'Đang bán' : 'Ngừng bán'}
                </Tag>
            ),
        },
        {
            title: 'Thao tác',
            key: 'actions',
            width: 180,
            render: (_, record) => (
                <Space>
                    <Tooltip title="Xem chi tiết">
                        <Button
                            size="small"
                            icon={<InfoCircleOutlined />}
                            onClick={() => handleViewDetails(record)}
                        />
                    </Tooltip>
                    <Tooltip title="Chỉnh sửa">
                        <Button
                            type="primary"
                            size="small"
                            icon={<EditOutlined />}
                            onClick={() => handleEdit(record)}
                        />
                    </Tooltip>
                    <Tooltip title="Xem tồn kho">
                        <Button
                            size="small"
                            icon={<StockOutlined />}
                            onClick={() => handleViewStock(record)}
                        />
                    </Tooltip>
                    <Tooltip title="Xóa">
                        <Button
                            danger
                            size="small"
                            icon={<DeleteOutlined />}
                            onClick={() => handleDelete(record)}
                        />
                    </Tooltip>
                </Space>
            ),
        },
    ];

    return (
        <div>
            <Card
                title={
                    <Space>
                        <Title level={4} style={{ margin: 0 }}>Quản lý Sản phẩm</Title>
                        <Badge count={pagination.total} showZero style={{ backgroundColor: '#108ee9' }} />
                    </Space>
                }
                extra={
                    <Space>
                        <Button
                            type="primary"
                            icon={<PlusOutlined />}
                            onClick={handleAdd}
                        >
                            Thêm Sản phẩm
                        </Button>
                        <Dropdown overlay={moreMenu} trigger={['click']}>
                            <Button icon={<MoreOutlined />}>
                                Thêm <DownloadOutlined />
                            </Button>
                        </Dropdown>
                    </Space>
                }
            >
                {/* Advanced Filters */}
                <Collapse style={{ marginBottom: 16 }}>
                    <Panel header={<Space><FilterOutlined />Bộ lọc nâng cao</Space>} key="filters">
                        <Row gutter={[16, 16]}>
                            <Col span={6}>
                                <Input
                                    placeholder="Tìm kiếm sản phẩm..."
                                    prefix={<SearchOutlined />}
                                    value={searchText}
                                    onChange={handleSearch}
                                    allowClear
                                />
                            </Col>
                            <Col span={4}>
                                <Select
                                    placeholder="Danh mục"
                                    value={selectedCategory}
                                    onChange={setSelectedCategory}
                                    allowClear
                                    style={{ width: '100%' }}
                                    options={categories.map(cat => ({
                                        value: cat.id,
                                        label: cat.name
                                    }))}
                                />
                            </Col>
                            <Col span={4}>
                                <Select
                                    placeholder="Thương hiệu"
                                    value={selectedBrand}
                                    onChange={setSelectedBrand}
                                    allowClear
                                    style={{ width: '100%' }}
                                    options={brands}
                                />
                            </Col>
                            <Col span={4}>
                                <Select
                                    placeholder="Trạng thái"
                                    value={statusFilter}
                                    onChange={setStatusFilter}
                                    allowClear
                                    style={{ width: '100%' }}
                                    options={[
                                        { value: true, label: 'Đang bán' },
                                        { value: false, label: 'Ngừng bán' }
                                    ]}
                                />
                            </Col>
                            <Col span={4}>
                                <Select
                                    placeholder="Sắp xếp"
                                    value={`${sortBy}-${sortOrder}`}
                                    onChange={(value) => {
                                        const [field, order] = value.split('-');
                                        setSortBy(field);
                                        setSortOrder(order);
                                    }}
                                    style={{ width: '100%' }}
                                    options={[
                                        { value: 'createdAt-desc', label: 'Mới nhất' },
                                        { value: 'createdAt-asc', label: 'Cũ nhất' },
                                        { value: 'name-asc', label: 'Tên A-Z' },
                                        { value: 'name-desc', label: 'Tên Z-A' },
                                        { value: 'price-asc', label: 'Giá thấp-cao' },
                                        { value: 'price-desc', label: 'Giá cao-thấp' },
                                        { value: 'stock-asc', label: 'Tồn kho ít' },
                                        { value: 'stock-desc', label: 'Tồn kho nhiều' }
                                    ]}
                                />
                            </Col>
                            <Col span={2}>
                                <Button 
                                    icon={<ReloadOutlined />} 
                                    onClick={resetFilters}
                                    title="Đặt lại bộ lọc"
                                />
                            </Col>
                        </Row>
                    </Panel>
                </Collapse>

                {/* Selection Info */}
                {selectedRowKeys.length > 0 && (
                    <Alert
                        message={`Đã chọn ${selectedRowKeys.length} sản phẩm`}
                        type="info"
                        showIcon
                        style={{ marginBottom: 16 }}
                        action={
                            <Space>
                                <Button size="small" onClick={() => setBulkModalVisible(true)}>
                                    Cập nhật hàng loạt
                                </Button>
                                <Button size="small" onClick={() => setSelectedRowKeys([])}>
                                    Bỏ chọn
                                </Button>
                            </Space>
                        }
                    />
                )}

                <Table
                    rowSelection={rowSelection}
                    columns={columns}
                    dataSource={products}
                    rowKey="id"
                    pagination={{
                        current: pagination.current,
                        pageSize: pagination.pageSize,
                        total: pagination.total,
                        showSizeChanger: true,
                        showQuickJumper: true,
                        showTotal: (total, range) => 
                            `${range[0]}-${range[1]} của ${total} sản phẩm`,
                        onChange: (page, pageSize) => {
                            fetchProducts(page, pageSize, {
                                search: searchText,
                                categoryId: selectedCategory,
                                brand: selectedBrand,
                                minPrice: priceRange[0],
                                maxPrice: priceRange[1],
                                isActive: statusFilter,
                                sortBy,
                                sortOrder
                            });
                        },
                    }}
                    loading={loading}
                    scroll={{ x: 1200 }}
                />
            </Card>

            {/* Product Form Modal */}
            <ProductForm
                open={isModalOpen}
                onCancel={() => {
                    setModalOpen(false);
                    setEditingProduct(null);
                }}
                onSubmit={handleFormSubmit}
                initialValues={editingProduct}
                mode={editingProduct ? 'edit' : 'add'}
                categories={categories}
            />

            {/* Product Details Modal */}
            <ProductDetailsModal
                open={isDetailsModalVisible}
                onCancel={() => {
                    setDetailsModalVisible(false);
                    setSelectedProductId(null);
                }}
                productId={selectedProductId}
                onEdit={handleEdit}
                onDelete={handleDelete}
            />

            {/* Stock Info Modal */}
            <Modal
                title={`Thông tin tồn kho - ${selectedProduct?.name}`}
                open={isStockModalVisible}
                onCancel={() => setStockModalVisible(false)}
                footer={null}
                width={600}
            >
                {stockInfo && (
                    <div>
                        <Descriptions bordered column={2}>
                            <Descriptions.Item label="Tổng tồn kho">{stockInfo.totalStock}</Descriptions.Item>
                            <Descriptions.Item label="Trong giỏ hàng">{stockInfo.inCarts}</Descriptions.Item>
                            <Descriptions.Item label="Có thể bán">{stockInfo.availableStock}</Descriptions.Item>
                            <Descriptions.Item label="Trạng thái">
                                <Tag color={stockInfo.isAvailable ? 'green' : 'red'}>
                                    {stockInfo.isAvailable ? 'Còn hàng' : 'Hết hàng'}
                                </Tag>
                            </Descriptions.Item>
                        </Descriptions>
                        
                        <Divider />
                        
                        <Form form={stockForm} onFinish={handleUpdateStock} layout="inline">
                            <Form.Item
                                name="quantity"
                                label="Điều chỉnh tồn kho"
                                rules={[{ required: true, message: 'Vui lòng nhập số lượng!' }]}
                            >
                                <InputNumber 
                                    placeholder="Số dương: tăng, số âm: giảm"
                                    style={{ width: 200 }}
                                />
                            </Form.Item>
                            <Form.Item>
                                <Button type="primary" htmlType="submit">
                                    Cập nhật
                                </Button>
                            </Form.Item>
                        </Form>
                    </div>
                )}
            </Modal>

            {/* Bulk Update Modal */}
            <Modal
                title={`Cập nhật hàng loạt (${selectedRowKeys.length} sản phẩm)`}
                open={isBulkModalVisible}
                onCancel={() => setBulkModalVisible(false)}
                footer={null}
                width={600}
            >
                <Form form={bulkForm} onFinish={handleBulkUpdate} layout="vertical">
                    <Form.Item name="isActive" label="Trạng thái">
                        <Select placeholder="Chọn trạng thái" allowClear>
                            <Select.Option value={true}>Đang bán</Select.Option>
                            <Select.Option value={false}>Ngừng bán</Select.Option>
                        </Select>
                    </Form.Item>
                    <Form.Item name="warranty" label="Bảo hành">
                        <Input placeholder="VD: 12 tháng" />
                    </Form.Item>
                    <Form.Item name="categoryId" label="Danh mục">
                        <Select placeholder="Chọn danh mục" allowClear>
                            {categories.map(cat => (
                                <Select.Option key={cat.id} value={cat.id}>
                                    {cat.name}
                                </Select.Option>
                            ))}
                        </Select>
                    </Form.Item>
                    <Form.Item>
                        <Space>
                            <Button type="primary" htmlType="submit">
                                Cập nhật
                            </Button>
                            <Button onClick={() => setBulkModalVisible(false)}>
                                Hủy
                            </Button>
                        </Space>
                    </Form.Item>
                </Form>
            </Modal>

            {/* Analytics Modal */}
            <Modal
                title="Phân tích sản phẩm (30 ngày qua)"
                open={isAnalyticsVisible}
                onCancel={() => setAnalyticsVisible(false)}
                footer={null}
                width={800}
            >
                {productAnalytics && (
                    <div>
                        <Row gutter={16} style={{ marginBottom: 24 }}>
                            <Col span={6}>
                                <Statistic
                                    title="Tổng sản phẩm"
                                    value={productAnalytics.totalProducts}
                                    prefix={<StockOutlined />}
                                />
                            </Col>
                            <Col span={6}>
                                <Statistic
                                    title="Sản phẩm không hoạt động"
                                    value={productAnalytics.inactiveProducts}
                                    valueStyle={{ color: '#cf1322' }}
                                />
                            </Col>
                            <Col span={6}>
                                <Statistic
                                    title="Sản phẩm bán chạy"
                                    value={productAnalytics.topSellingProducts?.length || 0}
                                    valueStyle={{ color: '#3f8600' }}
                                />
                            </Col>
                            <Col span={6}>
                                <Statistic
                                    title="Sản phẩm sắp hết"
                                    value={productAnalytics.lowStockProducts?.length || 0}
                                    valueStyle={{ color: '#faad14' }}
                                />
                            </Col>
                        </Row>

                        {productAnalytics.topSellingProducts?.length > 0 && (
                            <div>
                                <Title level={5}>Sản phẩm bán chạy nhất</Title>
                                <Table
                                    dataSource={productAnalytics.topSellingProducts}
                                    pagination={false}
                                    size="small"
                                    columns={[
                                        { title: 'Tên sản phẩm', dataIndex: 'name', key: 'name' },
                                        { title: 'Đã bán', dataIndex: 'totalSold', key: 'totalSold' },
                                        { 
                                            title: 'Doanh thu', 
                                            dataIndex: 'revenue', 
                                            key: 'revenue',
                                            render: (value) => `${value.toLocaleString('vi-VN')}đ`
                                        }
                                    ]}
                                />
                            </div>
                        )}

                        {productAnalytics.lowStockProducts?.length > 0 && (
                            <div style={{ marginTop: 24 }}>
                                <Title level={5}>Sản phẩm sắp hết hàng</Title>
                                <Table
                                    dataSource={productAnalytics.lowStockProducts}
                                    pagination={false}
                                    size="small"
                                    columns={[
                                        { title: 'Tên sản phẩm', dataIndex: 'name', key: 'name' },
                                        { title: 'Tồn kho hiện tại', dataIndex: 'currentStock', key: 'currentStock' },
                                        { title: 'Nên nhập thêm', dataIndex: 'recommendedRestock', key: 'recommendedRestock' }
                                    ]}
                                />
                            </div>
                        )}
                    </div>
                )}
            </Modal>

            {/* Import Modal */}
            <Modal
                title="Nhập dữ liệu sản phẩm"
                open={isImportModalVisible}
                onCancel={() => setImportModalVisible(false)}
                footer={null}
            >
                <Upload.Dragger
                    accept=".csv,.xlsx,.xls"
                    beforeUpload={(file) => {
                        handleImport(file);
                        return false;
                    }}
                    showUploadList={false}
                >
                    <p className="ant-upload-drag-icon">
                        <UploadOutlined />
                    </p>
                    <p className="ant-upload-text">Kéo thả file hoặc click để chọn</p>
                    <p className="ant-upload-hint">
                        Hỗ trợ file CSV, Excel (.xlsx, .xls)
                    </p>
                </Upload.Dragger>
                
                <Alert
                    message="Lưu ý"
                    description="File import phải có các cột: name, description, price, stock, categoryId, brand (tùy chọn)"
                    type="info"
                    style={{ marginTop: 16 }}
                />
            </Modal>
        </div>
    );
};

export default Products;