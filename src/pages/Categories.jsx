import React, { useState, useEffect, useMemo } from 'react';
import { Table, Card, Button, Input, Space, Modal, message } from 'antd';
import { SearchOutlined, PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import debounce from 'lodash/debounce';
import CategoryForm from '../components/Form/CategoryForm';
import useCategoryStore from '../store/categoryStore';

const Categories = () => {
    const [searchText, setSearchText] = useState('');
    const [isModalOpen, setModalOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);

    const categories = useCategoryStore((state) => state.categories);
    const loading = useCategoryStore((state) => state.loading);
    const pagination = useCategoryStore((state) => state.pagination);
    const fetchCategories = useCategoryStore((state) => state.fetchCategories);
    const addCategory = useCategoryStore((state) => state.addCategory);
    const updateCategory = useCategoryStore((state) => state.updateCategory);
    const deleteCategory = useCategoryStore((state) => state.deleteCategory);

    const debouncedSearch = useMemo(
        () => debounce((value) => {
            fetchCategories(1, pagination.pageSize, value);
        }, 300),
        [fetchCategories, pagination.pageSize]
    );

    const handleSearch = (e) => {
        setSearchText(e.target.value);
        debouncedSearch(e.target.value);
    };

    useEffect(() => {
        fetchCategories(1, 10);
    }, [fetchCategories]);

    const handleEdit = (record) => {
        setEditingCategory(record);
        setModalOpen(true);
    };

    const handleAdd = () => {
        setEditingCategory(null);
        setModalOpen(true);
    };

    const handleFormSubmit = async (values) => {
        try {
            if (editingCategory) {
                const response = await updateCategory(editingCategory.id, values);
                if (response.result) {
                    message.success(response.msg || 'Cập nhật danh mục thành công');
                    setModalOpen(false);
                }
            } else {
                const response = await addCategory(values);
                if (response.result) {
                    message.success(response.msg || 'Thêm danh mục thành công');
                    setModalOpen(false);
                }
            }
        } catch (error) {
            message.error('Không thể lưu danh mục');
        }
    };

    const handleDelete = (record) => {
        Modal.confirm({
            title: 'Xóa Danh Mục',
            content: `Bạn có chắc chắn muốn xóa danh mục "${record.name}"?`,
            okText: 'Có',
            okType: 'danger',
            cancelText: 'Không',
            onOk: async () => {
                try {
                    const response = await deleteCategory(record.id);
                    if (response.result) {
                        message.success(response.msg || 'Xóa danh mục thành công');
                    }
                } catch (error) {
                    message.error('Không thể xóa danh mục');
                }
            }
        });
    };

    const columns = [
        {
            title: 'ID',
            dataIndex: 'id',
            key: 'id',
            width: '100px',
        },
        {
            title: 'Name',
            dataIndex: 'name',
            key: 'name',
            filteredValue: searchText ? [searchText] : null,
            onFilter: (value, record) => {
                return String(record.name).toLowerCase().includes(value.toLowerCase());
            },
        },
        {
            title: 'Description',
            dataIndex: 'description',
            key: 'description',
            ellipsis: true,
        },
        {
            title: 'Actions',
            key: 'actions',
            render: (_, record) => (
                <Space>
                    <Button
                        icon={<EditOutlined />}
                        onClick={() => handleEdit(record)}
                    />
                    <Button
                        icon={<DeleteOutlined />}
                        danger
                        onClick={() => handleDelete(record)}
                    />
                </Space>
            ),
        },
    ];

    return (
        <div>
            <Card
                title="Quản lý Danh mục"
                extra={
                    <Space>
                        <Input
                            placeholder="Tìm kiếm danh mục..."
                            prefix={<SearchOutlined />}
                            onChange={handleSearch}
                            style={{ width: 200 }}
                        />
                        <Button
                            type="primary"
                            icon={<PlusOutlined />}
                            onClick={handleAdd}
                        >
                            Thêm Danh mục
                        </Button>
                    </Space>
                }
            >
                <Table
                    columns={columns}
                    dataSource={categories}
                    pagination={{
                        current: pagination.current,
                        pageSize: pagination.pageSize,
                        total: pagination.total,
                        onChange: (page, pageSize) => {
                            fetchCategories(page, pageSize, searchText);
                        },
                    }}
                    loading={loading}
                />
            </Card>

            <CategoryForm
                open={isModalOpen}
                onCancel={() => {
                    setModalOpen(false);
                    setEditingCategory(null);
                }}
                onSubmit={handleFormSubmit}
                initialValues={editingCategory}
                mode={editingCategory ? 'edit' : 'add'}
            />
        </div>
    );
};

export default Categories;