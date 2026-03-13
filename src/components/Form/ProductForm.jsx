import React, { useState, useEffect } from 'react';
import { 
    Form, Input, Modal, InputNumber, Select, Switch, 
    Tabs, Row, Col, Button, Tag, Space, Divider,
    Typography, Tooltip, Card, Image, List, message, Alert
} from 'antd';
import { 
    PlusOutlined, DeleteOutlined, InfoCircleOutlined,
    EyeOutlined, StarOutlined, StarFilled,
    DragOutlined, CameraOutlined
} from '@ant-design/icons';

const { TextArea } = Input;
const { TabPane } = Tabs;
const { Text } = Typography;

const ProductForm = ({ open, onCancel, onSubmit, initialValues, mode = 'add', categories }) => {
    const [form] = Form.useForm();
    const [specifications, setSpecifications] = useState({});
    const [features, setFeatures] = useState([]);
    const [tags, setTags] = useState([]);
    const [newSpecKey, setNewSpecKey] = useState('');
    const [newSpecValue, setNewSpecValue] = useState('');
    const [newFeature, setNewFeature] = useState('');
    const [newTag, setNewTag] = useState('');
    const [imagePreview, setImagePreview] = useState('');
    const [productImages, setProductImages] = useState([]);
    const [newImageUrl, setNewImageUrl] = useState('');
    const [newImageAlt, setNewImageAlt] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (initialValues) {
            form.setFieldsValue(initialValues);
            setSpecifications(initialValues.specifications || {});
            setFeatures(initialValues.features || []);
            setTags(initialValues.tags ? initialValues.tags.split(',').map(tag => tag.trim()) : []);
            setImagePreview(initialValues.image || '');
            setProductImages(initialValues.images || []);
        } else {
            form.resetFields();
            setSpecifications({});
            setFeatures([]);
            setTags([]);
            setImagePreview('');
            setProductImages([]);
        }
        // Reset submitting state when modal opens/closes
        setIsSubmitting(false);
    }, [initialValues, form, open]);

    const handleSubmit = () => {
        setIsSubmitting(true);
        
        form.validateFields()
            .then((values) => {
                const formattedValues = {
                    ...values,
                    specifications,
                    features,
                    tags: tags.join(', '),
                    images: productImages
                };
                
                // Call onSubmit and handle the response
                Promise.resolve(onSubmit(formattedValues))
                    .then(() => {
                        if (mode === 'add') {
                            form.resetFields();
                            setSpecifications({});
                            setFeatures([]);
                            setTags([]);
                            setImagePreview('');
                            setProductImages([]);
                        }
                    })
                    .catch((error) => {
                        console.error('Submit error:', error);
                    })
                    .finally(() => {
                        setIsSubmitting(false);
                    });
            })
            .catch((errorInfo) => {
                setIsSubmitting(false);
                console.log('Validate Failed:', errorInfo);
                
                // Scroll to first error field
                if (errorInfo.errorFields && errorInfo.errorFields.length > 0) {
                    const firstErrorField = errorInfo.errorFields[0];
                    const fieldName = Array.isArray(firstErrorField.name) ? firstErrorField.name[0] : firstErrorField.name;
                    
                    // Scroll to the field
                    form.scrollToField(fieldName);
                    
                    const errorCount = errorInfo.errorFields.length;
                    
                    // Show main error message
                    message.error(`Có ${errorCount} lỗi cần khắc phục. Vui lòng kiểm tra các trường bắt buộc!`);
                    
                    // Map field names to Vietnamese
                    const fieldNameMap = {
                        'name': 'Tên sản phẩm',
                        'description': 'Mô tả sản phẩm',
                        'price': 'Giá sản phẩm',
                        'stock': 'Số lượng tồn kho',
                        'categoryId': 'Danh mục',
                        'image': 'Hình ảnh chính',
                        'brand': 'Thương hiệu',
                        'model': 'Model',
                        'sku': 'SKU',
                        'metaTitle': 'Meta Title',
                        'metaDescription': 'Meta Description'
                    };
                    
                    // Show specific field errors with delay
                    errorInfo.errorFields.forEach((field, index) => {
                        if (field.errors && field.errors.length > 0) {
                            const fieldName = Array.isArray(field.name) ? field.name[0] : field.name;
                            const errorMessage = field.errors[0];
                            const vietnameseFieldName = fieldNameMap[fieldName] || fieldName;
                            
                            setTimeout(() => {
                                message.warning(`❌ ${vietnameseFieldName}: ${errorMessage}`);
                            }, (index + 1) * 800);
                        }
                    });
                    
                    // Show helpful tip after all errors
                    setTimeout(() => {
                        message.info('💡 Tip: Các trường có dấu * là bắt buộc phải điền');
                    }, (errorCount + 1) * 800);
                    
                } else {
                    message.error('Có lỗi xảy ra khi kiểm tra thông tin. Vui lòng thử lại!');
                }
            });
    };

    const handleImageChange = (e) => {
        const url = e.target.value;
        setImagePreview(url);
        form.setFieldsValue({ image: url });
    };

    // Image management functions
    const addImageFromUrl = () => {
        if (!newImageUrl) {
            message.error('Vui lòng nhập URL hình ảnh');
            return;
        }

        const newImage = {
            id: Date.now(),
            imageUrl: newImageUrl,
            altText: newImageAlt || `${form.getFieldValue('name') || 'Product'} - Image ${productImages.length + 1}`,
            displayOrder: productImages.length,
            isMain: productImages.length === 0,
            type: 'url'
        };

        setProductImages([...productImages, newImage]);
        setNewImageUrl('');
        setNewImageAlt('');
        message.success('Thêm hình ảnh thành công');
    };

    const removeImage = (imageId) => {
        const updatedImages = productImages.filter(img => img.id !== imageId);
        // Reorder and ensure we have a main image
        const reorderedImages = updatedImages.map((img, index) => ({
            ...img,
            displayOrder: index,
            isMain: index === 0 && updatedImages.length > 0
        }));
        setProductImages(reorderedImages);
        message.success('Xóa hình ảnh thành công');
    };

    const setMainImage = (imageId) => {
        const updatedImages = productImages.map(img => ({
            ...img,
            isMain: img.id === imageId
        }));
        setProductImages(updatedImages);
        message.success('Đặt hình ảnh chính thành công');
    };

    const moveImage = (imageId, direction) => {
        const currentIndex = productImages.findIndex(img => img.id === imageId);
        if (currentIndex === -1) return;

        const newIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
        if (newIndex < 0 || newIndex >= productImages.length) return;

        const updatedImages = [...productImages];
        [updatedImages[currentIndex], updatedImages[newIndex]] = [updatedImages[newIndex], updatedImages[currentIndex]];
        
        // Update display order
        updatedImages.forEach((img, index) => {
            img.displayOrder = index;
        });

        setProductImages(updatedImages);
    };

    const updateImageAlt = (imageId, altText) => {
        const updatedImages = productImages.map(img => 
            img.id === imageId ? { ...img, altText } : img
        );
        setProductImages(updatedImages);
    };

    const addSpecification = () => {
        if (newSpecKey && newSpecValue) {
            setSpecifications({
                ...specifications,
                [newSpecKey]: newSpecValue
            });
            setNewSpecKey('');
            setNewSpecValue('');
        }
    };

    const removeSpecification = (key) => {
        const newSpecs = { ...specifications };
        delete newSpecs[key];
        setSpecifications(newSpecs);
    };

    const addFeature = () => {
        if (newFeature && !features.includes(newFeature)) {
            setFeatures([...features, newFeature]);
            setNewFeature('');
        }
    };

    const removeFeature = (index) => {
        setFeatures(features.filter((_, i) => i !== index));
    };

    const addTag = () => {
        if (newTag && !tags.includes(newTag)) {
            setTags([...tags, newTag]);
            setNewTag('');
        }
    };

    const removeTag = (tagToRemove) => {
        setTags(tags.filter(tag => tag !== tagToRemove));
    };

    const generateSKU = () => {
        const brand = form.getFieldValue('brand') || '';
        const model = form.getFieldValue('model') || '';
        const name = form.getFieldValue('name') || '';
        
        const brandCode = brand.substring(0, 3).toUpperCase();
        const modelCode = model.substring(0, 3).toUpperCase();
        const nameCode = name.substring(0, 3).toUpperCase();
        const randomNum = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
        
        const sku = `${brandCode || nameCode}-${modelCode || 'PRD'}-${randomNum}`;
        form.setFieldsValue({ sku });
    };

    const generateMetaFromName = () => {
        const name = form.getFieldValue('name') || '';
        const brand = form.getFieldValue('brand') || '';
        const description = form.getFieldValue('description') || '';
        
        if (name) {
            const metaTitle = `${brand ? brand + ' ' : ''}${name} - Chất lượng cao, giá tốt`;
            const metaDescription = description 
                ? description.substring(0, 150) + '...'
                : `Mua ${name} chính hãng với giá tốt nhất. Giao hàng nhanh, bảo hành uy tín.`;
            
            form.setFieldsValue({ 
                metaTitle: metaTitle.substring(0, 60),
                metaDescription: metaDescription.substring(0, 160)
            });
        }
    };

    const handleCancel = () => {
        setIsSubmitting(false);
        onCancel();
    };

    return (
        <Modal
            open={open}
            title={mode === 'add' ? 'Thêm Sản phẩm mới' : 'Chỉnh sửa Sản phẩm'}
            okText={mode === 'add' ? 'Thêm' : 'Cập nhật'}
            cancelText="Hủy"
            onCancel={handleCancel}
            onOk={handleSubmit}
            width={900}
            style={{ top: 20 }}
            confirmLoading={isSubmitting}
        >
            <Form
                form={form}
                layout="vertical"
                initialValues={initialValues}
            >
                <Tabs defaultActiveKey="basic" type="card">
                    <TabPane tab="Thông tin cơ bản" key="basic">
                        {mode === 'edit' && (
                            <Form.Item name="id" label="ID">
                                <Input disabled />
                            </Form.Item>
                        )}

                        <Row gutter={16}>
                            <Col span={12}>
                                <Form.Item
                                    name="name"
                                    label="Tên sản phẩm"
                                    rules={[
                                        { required: true, message: 'Vui lòng nhập tên sản phẩm!' },
                                        { min: 3, message: 'Tên sản phẩm phải có ít nhất 3 ký tự!' }
                                    ]}
                                >
                                    <Input placeholder="Nhập tên sản phẩm" />
                                </Form.Item>
                            </Col>
                            <Col span={12}>
                                <Form.Item
                                    name="categoryId"
                                    label="Danh mục"
                                    rules={[{ required: true, message: 'Vui lòng chọn danh mục!' }]}
                                >
                                    <Select
                                        placeholder="Chọn danh mục"
                                        options={categories.map((cat) => ({
                                            value: cat.id,
                                            label: cat.name,
                                        }))}
                                    />
                                </Form.Item>
                            </Col>
                        </Row>

                        <Form.Item
                            name="description"
                            label="Mô tả sản phẩm"
                            rules={[
                                { required: true, message: 'Vui lòng nhập mô tả sản phẩm!' },
                                { min: 10, message: 'Mô tả phải có ít nhất 10 ký tự!' }
                            ]}
                        >
                            <TextArea 
                                rows={4} 
                                placeholder="Nhập mô tả chi tiết về sản phẩm (100-500 từ)"
                                showCount
                                maxLength={1000}
                            />
                        </Form.Item>

                        <Row gutter={16}>
                            <Col span={8}>
                                <Form.Item
                                    name="price"
                                    label="Giá (VNĐ)"
                                    rules={[
                                        { required: true, message: 'Vui lòng nhập giá sản phẩm!' },
                                        { type: 'number', min: 1000, message: 'Giá phải lớn hơn 1,000 VNĐ!' }
                                    ]}
                                >
                                    <InputNumber
                                        style={{ width: '100%' }}
                                        formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                                        parser={(value) => value.replace(/\$\s?|(,*)/g, '')}
                                        min={0}
                                        placeholder="Nhập giá"
                                    />
                                </Form.Item>
                            </Col>
                            <Col span={8}>
                                <Form.Item
                                    name="stock"
                                    label="Số lượng tồn kho"
                                    rules={[
                                        { required: true, message: 'Vui lòng nhập số lượng tồn kho!' },
                                        { type: 'number', min: 0, message: 'Số lượng không được âm!' }
                                    ]}
                                >
                                    <InputNumber
                                        style={{ width: '100%' }}
                                        min={0}
                                        placeholder="Nhập số lượng"
                                    />
                                </Form.Item>
                            </Col>
                            <Col span={8}>
                                <Form.Item
                                    name="isActive"
                                    label="Trạng thái"
                                    valuePropName="checked"
                                >
                                    <Switch 
                                        checkedChildren="Đang bán" 
                                        unCheckedChildren="Ngừng bán" 
                                        defaultChecked
                                    />
                                </Form.Item>
                            </Col>
                        </Row>
                    </TabPane>

                    <TabPane tab="Thông tin chi tiết" key="details">
                        <Row gutter={16}>
                            <Col span={8}>
                                <Form.Item
                                    name="brand"
                                    label="Thương hiệu"
                                    rules={[{ required: true, message: 'Vui lòng nhập thương hiệu!' }]}
                                >
                                    <Input placeholder="VD: Apple, Samsung" />
                                </Form.Item>
                            </Col>
                            <Col span={8}>
                                <Form.Item
                                    name="model"
                                    label="Model"
                                >
                                    <Input placeholder="VD: iPhone 15 Pro Max" />
                                </Form.Item>
                            </Col>
                            <Col span={8}>
                                <Form.Item
                                    name="sku"
                                    label={
                                        <Space>
                                            SKU
                                            <Tooltip title="Mã định danh duy nhất cho sản phẩm">
                                                <InfoCircleOutlined />
                                            </Tooltip>
                                        </Space>
                                    }
                                >
                                    <Input 
                                        placeholder="VD: APPLE-IP15PM-001"
                                        addonAfter={
                                            <Button 
                                                type="link" 
                                                size="small" 
                                                onClick={generateSKU}
                                            >
                                                Tự động
                                            </Button>
                                        }
                                    />
                                </Form.Item>
                            </Col>
                        </Row>

                        <Row gutter={16}>
                            <Col span={8}>
                                <Form.Item
                                    name="weight"
                                    label="Trọng lượng (kg)"
                                >
                                    <InputNumber
                                        style={{ width: '100%' }}
                                        min={0}
                                        step={0.01}
                                        placeholder="VD: 0.221"
                                    />
                                </Form.Item>
                            </Col>
                            <Col span={8}>
                                <Form.Item
                                    name="dimensions"
                                    label="Kích thước"
                                >
                                    <Input placeholder="VD: 15.9 x 7.7 x 0.8 cm" />
                                </Form.Item>
                            </Col>
                            <Col span={8}>
                                <Form.Item
                                    name="warranty"
                                    label="Bảo hành"
                                >
                                    <Input placeholder="VD: 12 tháng" />
                                </Form.Item>
                            </Col>
                        </Row>

                        <Row gutter={16}>
                            <Col span={12}>
                                <Form.Item
                                    name="color"
                                    label="Màu sắc"
                                >
                                    <Input placeholder="VD: Titan Tự Nhiên" />
                                </Form.Item>
                            </Col>
                            <Col span={12}>
                                <Form.Item
                                    name="material"
                                    label="Chất liệu"
                                >
                                    <Input placeholder="VD: Titan" />
                                </Form.Item>
                            </Col>
                        </Row>

                        {/* Specifications */}
                        <Divider>Thông số kỹ thuật</Divider>
                        <Card size="small">
                            <Row gutter={8} style={{ marginBottom: 8 }}>
                                <Col span={8}>
                                    <Input
                                        placeholder="Tên thông số"
                                        value={newSpecKey}
                                        onChange={(e) => setNewSpecKey(e.target.value)}
                                    />
                                </Col>
                                <Col span={12}>
                                    <Input
                                        placeholder="Giá trị"
                                        value={newSpecValue}
                                        onChange={(e) => setNewSpecValue(e.target.value)}
                                    />
                                </Col>
                                <Col span={4}>
                                    <Button 
                                        type="primary" 
                                        icon={<PlusOutlined />} 
                                        onClick={addSpecification}
                                        block
                                    >
                                        Thêm
                                    </Button>
                                </Col>
                            </Row>
                            {Object.entries(specifications).map(([key, value]) => (
                                <Tag
                                    key={key}
                                    closable
                                    onClose={() => removeSpecification(key)}
                                    style={{ marginBottom: 4 }}
                                >
                                    <strong>{key}:</strong> {value}
                                </Tag>
                            ))}
                        </Card>

                        {/* Features */}
                        <Divider>Tính năng nổi bật</Divider>
                        <Card size="small">
                            <Row gutter={8} style={{ marginBottom: 8 }}>
                                <Col span={20}>
                                    <Input
                                        placeholder="Nhập tính năng nổi bật"
                                        value={newFeature}
                                        onChange={(e) => setNewFeature(e.target.value)}
                                    />
                                </Col>
                                <Col span={4}>
                                    <Button 
                                        type="primary" 
                                        icon={<PlusOutlined />} 
                                        onClick={addFeature}
                                        block
                                    >
                                        Thêm
                                    </Button>
                                </Col>
                            </Row>
                            {features.map((feature, index) => (
                                <Tag
                                    key={index}
                                    closable
                                    onClose={() => removeFeature(index)}
                                    style={{ marginBottom: 4 }}
                                >
                                    {feature}
                                </Tag>
                            ))}
                        </Card>
                    </TabPane>

                    <TabPane tab="Hình ảnh" key="images">
                        {/* Main Image (Required) */}
                        <Card size="small" title="Hình ảnh chính (Bắt buộc)" style={{ marginBottom: 16 }}>
                            <Form.Item
                                name="image"
                                rules={[
                                    { required: true, message: 'Vui lòng nhập đường dẫn hình ảnh chính!' },
                                    { type: 'url', message: 'Vui lòng nhập đường dẫn hợp lệ!' }
                                ]}
                            >
                                <Input 
                                    placeholder="Nhập đường dẫn hình ảnh chính"
                                    onChange={handleImageChange}
                                    addonAfter={
                                        imagePreview && (
                                            <Button 
                                                type="link" 
                                                icon={<EyeOutlined />}
                                                onClick={() => window.open(imagePreview, '_blank')}
                                            >
                                                Xem
                                            </Button>
                                        )
                                    }
                                />
                            </Form.Item>

                            {imagePreview && (
                                <div style={{ textAlign: 'center', marginBottom: 16 }}>
                                    <Image
                                        src={imagePreview}
                                        alt="Main Preview"
                                        style={{
                                            maxWidth: '200px',
                                            maxHeight: '200px',
                                            objectFit: 'contain',
                                            border: '2px solid #1890ff',
                                            borderRadius: '6px'
                                        }}
                                        fallback="/placeholder-image.png"
                                    />
                                    <div style={{ marginTop: 8 }}>
                                        <Tag color="blue">Hình ảnh chính</Tag>
                                    </div>
                                </div>
                            )}
                        </Card>

                        {/* Additional Images */}
                        <Card size="small" title="Hình ảnh bổ sung (Tùy chọn)">
                            {/* Add Image Section */}
                            <div style={{ marginBottom: 16, padding: 16, backgroundColor: '#fafafa', borderRadius: 6 }}>
                                <Text strong>Thêm hình ảnh từ URL:</Text>
                                
                                <Row gutter={8} style={{ marginTop: 12 }}>
                                    <Col span={12}>
                                        <Input
                                            placeholder="URL hình ảnh"
                                            value={newImageUrl}
                                            onChange={(e) => setNewImageUrl(e.target.value)}
                                        />
                                    </Col>
                                    <Col span={8}>
                                        <Input
                                            placeholder="Mô tả hình ảnh (Alt text)"
                                            value={newImageAlt}
                                            onChange={(e) => setNewImageAlt(e.target.value)}
                                        />
                                    </Col>
                                    <Col span={4}>
                                        <Button 
                                            type="primary" 
                                            icon={<PlusOutlined />}
                                            onClick={addImageFromUrl}
                                            block
                                        >
                                            Thêm
                                        </Button>
                                    </Col>
                                </Row>
                            </div>

                            {/* Images List */}
                            {productImages.length > 0 ? (
                                <List
                                    grid={{ gutter: 16, xs: 1, sm: 2, md: 3, lg: 4 }}
                                    dataSource={productImages}
                                    renderItem={(image, index) => (
                                        <List.Item>
                                            <Card
                                                size="small"
                                                cover={
                                                    <div style={{ position: 'relative' }}>
                                                        <Image
                                                            src={image.imageUrl}
                                                            alt={image.altText}
                                                            style={{ 
                                                                height: 120, 
                                                                width: '100%',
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
                                                                padding: 4
                                                            }}>
                                                                <StarFilled style={{ color: 'white', fontSize: 12 }} />
                                                            </div>
                                                        )}
                                                    </div>
                                                }
                                                actions={[
                                                    <Tooltip title={image.isMain ? 'Đã là hình chính' : 'Đặt làm hình chính'}>
                                                        <Button
                                                            type="link"
                                                            size="small"
                                                            icon={image.isMain ? <StarFilled /> : <StarOutlined />}
                                                            onClick={() => setMainImage(image.id)}
                                                            disabled={image.isMain}
                                                            style={{ color: image.isMain ? '#faad14' : undefined }}
                                                        />
                                                    </Tooltip>,
                                                    <Tooltip title="Di chuyển lên">
                                                        <Button
                                                            type="link"
                                                            size="small"
                                                            icon={<DragOutlined />}
                                                            onClick={() => moveImage(image.id, 'up')}
                                                            disabled={index === 0}
                                                        />
                                                    </Tooltip>,
                                                    <Tooltip title="Xóa hình ảnh">
                                                        <Button
                                                            type="link"
                                                            size="small"
                                                            danger
                                                            icon={<DeleteOutlined />}
                                                            onClick={() => removeImage(image.id)}
                                                        />
                                                    </Tooltip>
                                                ]}
                                            >
                                                <Card.Meta
                                                    description={
                                                        <div>
                                                            <Input
                                                                size="small"
                                                                placeholder="Mô tả hình ảnh"
                                                                value={image.altText}
                                                                onChange={(e) => updateImageAlt(image.id, e.target.value)}
                                                                style={{ marginBottom: 4 }}
                                                            />
                                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                                <Text type="secondary" style={{ fontSize: 11 }}>
                                                                    Thứ tự: {image.displayOrder + 1}
                                                                </Text>
                                                                <Tag size="small" color="blue">
                                                                    URL
                                                                </Tag>
                                                            </div>
                                                        </div>
                                                    }
                                                />
                                            </Card>
                                        </List.Item>
                                    )}
                                />
                            ) : (
                                <div style={{ textAlign: 'center', padding: 40, color: '#999' }}>
                                    <CameraOutlined style={{ fontSize: 48, marginBottom: 16 }} />
                                    <div>Chưa có hình ảnh bổ sung</div>
                                    <Text type="secondary">Thêm URL hình ảnh để tăng tính hấp dẫn cho sản phẩm</Text>
                                </div>
                            )}

                            <Alert
                                message="Hướng dẫn hình ảnh"
                                description={
                                    <ul style={{ margin: 0, paddingLeft: 20 }}>
                                        <li>Chỉ hỗ trợ URL hình ảnh từ internet</li>
                                        <li>Định dạng: JPG, PNG, WebP</li>
                                        <li>Kích thước khuyến nghị: 800x800px trở lên</li>
                                        <li>Chất lượng cao, nền sạch, hiển thị rõ sản phẩm</li>
                                        <li>Có thể thay đổi thứ tự và đặt hình chính</li>
                                    </ul>
                                }
                                type="info"
                                showIcon
                                style={{ marginTop: 16 }}
                            />
                        </Card>
                    </TabPane>

                    <TabPane tab="SEO & Tags" key="seo">
                        <Form.Item
                            name="metaTitle"
                            label={
                                <Space>
                                    Meta Title
                                    <Tooltip title="Tiêu đề hiển thị trên kết quả tìm kiếm (50-60 ký tự)">
                                        <InfoCircleOutlined />
                                    </Tooltip>
                                </Space>
                            }
                        >
                            <Input 
                                placeholder="VD: iPhone 15 Pro Max - Smartphone cao cấp | Store Name"
                                showCount
                                maxLength={60}
                                addonAfter={
                                    <Button 
                                        type="link" 
                                        size="small" 
                                        onClick={generateMetaFromName}
                                    >
                                        Tự động
                                    </Button>
                                }
                            />
                        </Form.Item>

                        <Form.Item
                            name="metaDescription"
                            label={
                                <Space>
                                    Meta Description
                                    <Tooltip title="Mô tả hiển thị trên kết quả tìm kiếm (150-160 ký tự)">
                                        <InfoCircleOutlined />
                                    </Tooltip>
                                </Space>
                            }
                        >
                            <TextArea
                                rows={3}
                                placeholder="Mô tả hấp dẫn với từ khóa chính, bao gồm tính năng nổi bật và call-to-action"
                                showCount
                                maxLength={160}
                            />
                        </Form.Item>

                        <Divider>Tags (Từ khóa)</Divider>
                        <Card size="small">
                            <Row gutter={8} style={{ marginBottom: 8 }}>
                                <Col span={20}>
                                    <Input
                                        placeholder="Nhập tag (từ khóa)"
                                        value={newTag}
                                        onChange={(e) => setNewTag(e.target.value)}
                                        onPressEnter={addTag}
                                    />
                                </Col>
                                <Col span={4}>
                                    <Button 
                                        type="primary" 
                                        icon={<PlusOutlined />} 
                                        onClick={addTag}
                                        block
                                    >
                                        Thêm
                                    </Button>
                                </Col>
                            </Row>
                            {tags.map((tag, index) => (
                                <Tag
                                    key={index}
                                    closable
                                    onClose={() => removeTag(tag)}
                                    style={{ marginBottom: 4 }}
                                    color="blue"
                                >
                                    {tag}
                                </Tag>
                            ))}
                        </Card>
                        
                        <Text type="secondary">
                            <InfoCircleOutlined /> Gợi ý tags: thương hiệu, loại sản phẩm, tính năng chính, đối tượng sử dụng
                        </Text>
                    </TabPane>
                </Tabs>
            </Form>
        </Modal>
    );
};

export default ProductForm;