import { create } from 'zustand';
import axios from 'axios';
import { API_URL } from '../configs/api';
import { message } from 'antd';

const useProductStore = create((set, get) => ({
    products: [],
    loading: false,
    error: null,
    productDetails: null,
    productImages: [],
    productAnalytics: null,
    stockInfo: null,
    pagination: {
        current: 1,
        pageSize: 10,
        total: 0,
        totalPages: 0
    },
    
    // Enhanced fetch products with better filtering and search
    fetchProducts: async (page = 1, pageSize = 10, filters = {}) => {
        set({ loading: true, error: null });
        try {
            const token = localStorage.getItem('accessToken');
            if (!token) {
                throw new Error('Vui lòng đăng nhập lại để tiếp tục.');
            }
            
            const params = {
                page,
                limit: pageSize,
                categoryId: filters.categoryId,
                isActive: filters.isActive,
                search: filters.search,
                brand: filters.brand,
                minPrice: filters.minPrice,
                maxPrice: filters.maxPrice,
                includeImages: filters.includeImages || true,
                sortBy: filters.sortBy || 'createdAt',
                sortOrder: filters.sortOrder || 'desc'
            };
            
            // Remove undefined values
            Object.keys(params).forEach(key => {
                if (params[key] === undefined || params[key] === null || params[key] === '') {
                    delete params[key];
                }
            });
            
            const { data: response } = await axios.get(`${API_URL}/products`, {
                params,
                headers: { Authorization: `Bearer ${token}` },
                withCredentials: true
            });
            
            if (response.success) {
                const { products, total, page: currentPage, totalPages } = response.data;
                set({ 
                    products: products.map(product => ({
                        ...product,
                        price: parseFloat(product.price),
                        isActive: Boolean(product.isActive),
                        stock: parseInt(product.stock) || 0,
                        specifications: product.specifications ? JSON.parse(product.specifications) : {},
                        features: product.features ? JSON.parse(product.features) : []
                    })) || [], 
                    pagination: {
                        current: parseInt(currentPage) || 1,
                        pageSize: parseInt(pageSize) || 10,
                        total: parseInt(total) || 0,
                        totalPages: parseInt(totalPages) || 0
                    },
                    loading: false,
                    error: null
                });
            } else {
                message.error(response.message || 'Không thể lấy danh sách sản phẩm');
                set({ loading: false, error: response.message });
            }
        } catch (error) {
            const errorMessage = error.response?.data?.message || error.message || 'Không thể lấy danh sách sản phẩm';
            message.error(errorMessage);
            set({ 
                loading: false, 
                error: errorMessage,
                products: []
            });
        }
    },

    // Get product details with images
    fetchProductDetails: async (productId) => {
        set({ loading: true, error: null });
        try {
            const token = localStorage.getItem('accessToken');
            if (!token) {
                throw new Error('Vui lòng đăng nhập lại để tiếp tục.');
            }
            
            const { data: response } = await axios.get(`${API_URL}/products/${productId}/details`, {
                headers: { Authorization: `Bearer ${token}` },
                withCredentials: true
            });
            
            if (response.success) {
                const product = {
                    ...response.data,
                    price: parseFloat(response.data.price),
                    isActive: Boolean(response.data.isActive),
                    stock: parseInt(response.data.stock) || 0,
                    specifications: response.data.specifications ? JSON.parse(response.data.specifications) : {},
                    features: response.data.features ? JSON.parse(response.data.features) : []
                };
                
                set({ 
                    productDetails: product,
                    productImages: response.data.images || [],
                    loading: false,
                    error: null
                });
                return product;
            } else {
                message.error(response.message || 'Không thể lấy thông tin sản phẩm');
                set({ loading: false, error: response.message });
                return null;
            }
        } catch (error) {
            const errorMessage = error.response?.data?.message || 'Không thể lấy thông tin sản phẩm';
            message.error(errorMessage);
            set({ 
                loading: false, 
                error: errorMessage,
                productDetails: null,
                productImages: []
            });
            return null;
        }
    },

    // Enhanced add product with full data support
    addProduct: async (productData) => {
        set({ loading: true });
        try {
            const token = localStorage.getItem('accessToken');
            if (!token) {
                throw new Error('Vui lòng đăng nhập lại để tiếp tục.');
            }
            
            const formattedData = {
                name: productData.name?.trim(),
                description: productData.description?.trim(),
                image: productData.image,
                price: parseFloat(productData.price),
                stock: parseInt(productData.stock),
                categoryId: parseInt(productData.categoryId),
                isActive: productData.isActive ?? true,
                brand: productData.brand?.trim(),
                model: productData.model?.trim(),
                sku: productData.sku?.trim(),
                weight: productData.weight ? parseFloat(productData.weight) : null,
                dimensions: productData.dimensions?.trim(),
                color: productData.color?.trim(),
                material: productData.material?.trim(),
                warranty: productData.warranty?.trim(),
                specifications: productData.specifications ? JSON.stringify(productData.specifications) : null,
                features: productData.features ? JSON.stringify(productData.features) : null,
                tags: productData.tags?.trim(),
                metaTitle: productData.metaTitle?.trim(),
                metaDescription: productData.metaDescription?.trim(),
                // Add URL-based additional images
                additionalImages: productData.images ? JSON.stringify(
                    productData.images.map(img => ({
                        imageUrl: img.imageUrl,
                        altText: img.altText,
                        displayOrder: img.displayOrder,
                        isMain: img.isMain
                    }))
                ) : null
            };

            // Remove null/undefined values
            Object.keys(formattedData).forEach(key => {
                if (formattedData[key] === null || formattedData[key] === undefined || formattedData[key] === '') {
                    delete formattedData[key];
                }
            });
            
            const { data: response } = await axios.post(`${API_URL}/products`, formattedData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                withCredentials: true
            });
            
            if (response.success) {
                message.success(response.message || 'Thêm sản phẩm thành công');
                await get().fetchProducts();
                return response;
            } else {
                message.error(response.message || 'Không thể thêm sản phẩm');
                return response;
            }
        } catch (error) {
            const errorMessage = error.response?.data?.message || 'Không thể thêm sản phẩm';
            message.error(errorMessage);
            
            // Show validation errors if available
            if (error.response?.data?.errors) {
                error.response.data.errors.forEach(err => {
                    message.error(`${err.field}: ${err.message}`);
                });
            }
            
            throw error;
        } finally {
            set({ loading: false });
        }
    },

    // Enhanced update product
    updateProduct: async (id, productData) => {
        set({ loading: true });
        try {
            const token = localStorage.getItem('accessToken');
            if (!token) {
                throw new Error('Vui lòng đăng nhập lại để tiếp tục.');
            }
            
            const updateData = {};
            
            // Handle all possible fields
            const fields = [
                'name', 'description', 'image', 'price', 'stock', 'categoryId', 'isActive',
                'brand', 'model', 'sku', 'weight', 'dimensions', 'color', 'material',
                'warranty', 'tags', 'metaTitle', 'metaDescription'
            ];
            
            fields.forEach(field => {
                if (productData[field] !== undefined) {
                    if (field === 'price' || field === 'weight') {
                        updateData[field] = parseFloat(productData[field]);
                    } else if (field === 'stock' || field === 'categoryId') {
                        updateData[field] = parseInt(productData[field]);
                    } else if (typeof productData[field] === 'string') {
                        updateData[field] = productData[field].trim();
                    } else {
                        updateData[field] = productData[field];
                    }
                }
            });
            
            // Handle JSON fields
            if (productData.specifications !== undefined) {
                updateData.specifications = JSON.stringify(productData.specifications);
            }
            if (productData.features !== undefined) {
                updateData.features = JSON.stringify(productData.features);
            }
            
            // Handle additional images (URL-based only)
            if (productData.images !== undefined) {
                updateData.additionalImages = JSON.stringify(
                    productData.images.map(img => ({
                        imageUrl: img.imageUrl,
                        altText: img.altText,
                        displayOrder: img.displayOrder,
                        isMain: img.isMain
                    }))
                );
            }
            
            const { data: response } = await axios.put(`${API_URL}/products/${id}`, updateData, {
                headers: { 
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                withCredentials: true
            });
            
            if (response.success) {
                message.success(response.message || 'Cập nhật sản phẩm thành công');
                await get().fetchProducts();
                return response;
            } else {
                message.error(response.message || 'Không thể cập nhật sản phẩm');
                return response;
            }
        } catch (error) {
            const errorMessage = error.response?.data?.message || 'Không thể cập nhật sản phẩm';
            message.error(errorMessage);
            
            // Show validation errors if available
            if (error.response?.data?.errors) {
                error.response.data.errors.forEach(err => {
                    message.error(`${err.field}: ${err.message}`);
                });
            }
            
            throw error;
        } finally {
            set({ loading: false });
        }
    },

    // Update product with images (for file uploads)
    updateProductWithImages: async (id, productData, images) => {
        set({ loading: true });
        try {
            const token = localStorage.getItem('accessToken');
            if (!token) {
                throw new Error('Vui lòng đăng nhập lại để tiếp tục.');
            }
            
            const formData = new FormData();
            
            // Add basic product data
            const basicFields = [
                'name', 'description', 'image', 'price', 'stock', 'categoryId', 'isActive',
                'brand', 'model', 'sku', 'weight', 'dimensions', 'color', 'material',
                'warranty', 'tags', 'metaTitle', 'metaDescription'
            ];
            
            basicFields.forEach(field => {
                if (productData[field] !== undefined && productData[field] !== null && productData[field] !== '') {
                    if (field === 'price' || field === 'weight') {
                        formData.append(field, parseFloat(productData[field]));
                    } else if (field === 'stock' || field === 'categoryId') {
                        formData.append(field, parseInt(productData[field]));
                    } else {
                        formData.append(field, productData[field]);
                    }
                }
            });
            
            // Add JSON fields
            if (productData.specifications !== undefined) {
                formData.append('specifications', JSON.stringify(productData.specifications));
            }
            if (productData.features !== undefined) {
                formData.append('features', JSON.stringify(productData.features));
            }
            
            // Add images
            if (images && images.length > 0) {
                let fileIndex = 0;
                let urlIndex = 0;
                
                images.forEach((image, index) => {
                    if (image.type === 'file' && image.file) {
                        // Add file
                        formData.append('imageFiles', image.file);
                        formData.append(`fileImageData[${fileIndex}]`, JSON.stringify({
                            altText: image.altText || `${productData.name} - Image ${index + 1}`,
                            displayOrder: image.displayOrder || index,
                            isMain: image.isMain || false
                        }));
                        fileIndex++;
                    } else if (image.type === 'url') {
                        // Add URL-based image data
                        formData.append(`urlImageData[${urlIndex}]`, JSON.stringify({
                            imageUrl: image.imageUrl,
                            altText: image.altText || `${productData.name} - Image ${index + 1}`,
                            displayOrder: image.displayOrder || index,
                            isMain: image.isMain || false
                        }));
                        urlIndex++;
                    }
                });
            }
            
            const { data: response } = await axios.put(`${API_URL}/products/${id}/with-images`, formData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data'
                },
                withCredentials: true
            });
            
            if (response.success) {
                message.success(response.message || 'Cập nhật sản phẩm và hình ảnh thành công');
                await get().fetchProducts();
                return response;
            } else {
                message.error(response.message || 'Không thể cập nhật sản phẩm');
                return response;
            }
        } catch (error) {
            const errorMessage = error.response?.data?.message || 'Không thể cập nhật sản phẩm';
            message.error(errorMessage);
            throw error;
        } finally {
            set({ loading: false });
        }
    },
    
    deleteProduct: async (id) => {
        set({ loading: true });
        try {
            const token = localStorage.getItem('accessToken');
            if (!token) {
                throw new Error('Vui lòng đăng nhập lại để tiếp tục.');
            }
            
            const { data: response } = await axios.delete(`${API_URL}/products/${id}`, {
                headers: { Authorization: `Bearer ${token}` },
                withCredentials: true
            });
            
            if (response.success) {
                message.success(response.message || 'Xóa sản phẩm thành công');
                await get().fetchProducts();
                return response;
            } else {
                message.error(response.message || 'Không thể xóa sản phẩm');
                return response;
            }
        } catch (error) {
            const errorMessage = error.response?.data?.message || 'Không thể xóa sản phẩm';
            message.error(errorMessage);
            throw error;
        } finally {
            set({ loading: false });
        }
    },

    // Get stock information
    fetchStockInfo: async (productId) => {
        try {
            const token = localStorage.getItem('accessToken');
            if (!token) {
                throw new Error('Vui lòng đăng nhập lại để tiếp tục.');
            }
            
            const { data: response } = await axios.get(`${API_URL}/products/${productId}/stock`, {
                headers: { Authorization: `Bearer ${token}` },
                withCredentials: true
            });
            
            if (response.success) {
                set({ stockInfo: response.data });
                return response.data;
            } else {
                message.error(response.message || 'Không thể lấy thông tin tồn kho');
                return null;
            }
        } catch (error) {
            const errorMessage = error.response?.data?.message || 'Không thể lấy thông tin tồn kho';
            message.error(errorMessage);
            return null;
        }
    },

    updateStock: async (id, quantity) => {
        set({ loading: true });
        try {
            const token = localStorage.getItem('accessToken');
            if (!token) {
                throw new Error('Vui lòng đăng nhập lại để tiếp tục.');
            }
            
            const updateData = {
                quantity: parseInt(quantity)
            };
            
            const { data: response } = await axios.patch(`${API_URL}/products/stock/${id}`, updateData, {
                headers: { 
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                withCredentials: true
            });
            
            if (response.success) {
                message.success(response.message || 'Cập nhật số lượng tồn kho thành công');
                await get().fetchProducts();
                return response;
            } else {
                message.error(response.message || 'Không thể cập nhật số lượng tồn kho');
                return response;
            }
        } catch (error) {
            const errorMessage = error.response?.data?.message || 'Không thể cập nhật số lượng tồn kho';
            message.error(errorMessage);
            
            // Show specific stock error if available
            if (error.response?.data?.error?.code === 'INSUFFICIENT_STOCK') {
                const { currentStock, requestedDecrease } = error.response.data.error;
                message.error(`Tồn kho hiện tại: ${currentStock}, không thể giảm ${requestedDecrease}`);
            }
            
            throw error;
        } finally {
            set({ loading: false });
        }
    },

    // Bulk operations
    bulkUpdateProducts: async (productIds, updates) => {
        set({ loading: true });
        try {
            const token = localStorage.getItem('accessToken');
            if (!token) {
                throw new Error('Vui lòng đăng nhập lại để tiếp tục.');
            }
            
            const { data: response } = await axios.patch(`${API_URL}/products/bulk-update`, {
                productIds,
                updates
            }, {
                headers: { 
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                withCredentials: true
            });
            
            if (response.success) {
                message.success(`Cập nhật thành công ${productIds.length} sản phẩm`);
                await get().fetchProducts();
                return response;
            } else {
                message.error(response.message || 'Không thể cập nhật sản phẩm');
                return response;
            }
        } catch (error) {
            const errorMessage = error.response?.data?.message || 'Không thể cập nhật sản phẩm';
            message.error(errorMessage);
            throw error;
        } finally {
            set({ loading: false });
        }
    },

    bulkUpdateStock: async (stockUpdates) => {
        set({ loading: true });
        try {
            const token = localStorage.getItem('accessToken');
            if (!token) {
                throw new Error('Vui lòng đăng nhập lại để tiếp tục.');
            }
            
            const { data: response } = await axios.patch(`${API_URL}/products/bulk-stock`, {
                updates: stockUpdates
            }, {
                headers: { 
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                withCredentials: true
            });
            
            if (response.success) {
                message.success(`Cập nhật tồn kho thành công ${stockUpdates.length} sản phẩm`);
                await get().fetchProducts();
                return response;
            } else {
                message.error(response.message || 'Không thể cập nhật tồn kho');
                return response;
            }
        } catch (error) {
            const errorMessage = error.response?.data?.message || 'Không thể cập nhật tồn kho';
            message.error(errorMessage);
            throw error;
        } finally {
            set({ loading: false });
        }
    },

    // Product analytics
    fetchProductAnalytics: async (period = '30days') => {
        try {
            const token = localStorage.getItem('accessToken');
            if (!token) {
                throw new Error('Vui lòng đăng nhập lại để tiếp tục.');
            }
            
            const { data: response } = await axios.get(`${API_URL}/products/analytics/performance`, {
                params: { period },
                headers: { Authorization: `Bearer ${token}` },
                withCredentials: true
            });
            
            if (response.success) {
                set({ productAnalytics: response.data });
                return response.data;
            } else {
                message.error(response.message || 'Không thể lấy dữ liệu phân tích');
                return null;
            }
        } catch (error) {
            const errorMessage = error.response?.data?.message || 'Không thể lấy dữ liệu phân tích';
            message.error(errorMessage);
            return null;
        }
    },

    // Image management functions
    addProductImages: async (productId, imageFiles) => {
        set({ loading: true });
        try {
            const token = localStorage.getItem('accessToken');
            if (!token) {
                throw new Error('Vui lòng đăng nhập lại để tiếp tục.');
            }
            
            const formData = new FormData();
            imageFiles.forEach((file, index) => {
                formData.append('images', file);
                formData.append(`imageData[${index}]`, JSON.stringify({
                    altText: file.altText || `Product image ${index + 1}`,
                    displayOrder: file.displayOrder || index,
                    isMain: file.isMain || false
                }));
            });
            
            const { data: response } = await axios.post(`${API_URL}/products/${productId}/images`, formData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data'
                },
                withCredentials: true
            });
            
            if (response.success) {
                message.success('Thêm hình ảnh thành công');
                await get().fetchProductDetails(productId);
                return response;
            } else {
                message.error(response.message || 'Không thể thêm hình ảnh');
                return response;
            }
        } catch (error) {
            const errorMessage = error.response?.data?.message || 'Không thể thêm hình ảnh';
            message.error(errorMessage);
            throw error;
        } finally {
            set({ loading: false });
        }
    },

    updateProductImage: async (productId, imageId, imageData) => {
        try {
            const token = localStorage.getItem('accessToken');
            if (!token) {
                throw new Error('Vui lòng đăng nhập lại để tiếp tục.');
            }
            
            const { data: response } = await axios.put(`${API_URL}/products/${productId}/images/${imageId}`, imageData, {
                headers: { 
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                withCredentials: true
            });
            
            if (response.success) {
                message.success('Cập nhật hình ảnh thành công');
                await get().fetchProductDetails(productId);
                return response;
            } else {
                message.error(response.message || 'Không thể cập nhật hình ảnh');
                return response;
            }
        } catch (error) {
            const errorMessage = error.response?.data?.message || 'Không thể cập nhật hình ảnh';
            message.error(errorMessage);
            throw error;
        }
    },

    setMainImage: async (productId, imageId) => {
        try {
            const token = localStorage.getItem('accessToken');
            if (!token) {
                throw new Error('Vui lòng đăng nhập lại để tiếp tục.');
            }
            
            const { data: response } = await axios.patch(`${API_URL}/products/${productId}/images/${imageId}/set-main`, {}, {
                headers: { Authorization: `Bearer ${token}` },
                withCredentials: true
            });
            
            if (response.success) {
                message.success('Đặt hình ảnh chính thành công');
                await get().fetchProductDetails(productId);
                return response;
            } else {
                message.error(response.message || 'Không thể đặt hình ảnh chính');
                return response;
            }
        } catch (error) {
            const errorMessage = error.response?.data?.message || 'Không thể đặt hình ảnh chính';
            message.error(errorMessage);
            throw error;
        }
    },

    reorderImages: async (productId, imageOrders) => {
        try {
            const token = localStorage.getItem('accessToken');
            if (!token) {
                throw new Error('Vui lòng đăng nhập lại để tiếp tục.');
            }
            
            const { data: response } = await axios.patch(`${API_URL}/products/${productId}/images/reorder`, {
                imageOrders
            }, {
                headers: { 
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                withCredentials: true
            });
            
            if (response.success) {
                message.success('Sắp xếp hình ảnh thành công');
                await get().fetchProductDetails(productId);
                return response;
            } else {
                message.error(response.message || 'Không thể sắp xếp hình ảnh');
                return response;
            }
        } catch (error) {
            const errorMessage = error.response?.data?.message || 'Không thể sắp xếp hình ảnh';
            message.error(errorMessage);
            throw error;
        }
    },

    deleteProductImage: async (productId, imageId) => {
        try {
            const token = localStorage.getItem('accessToken');
            if (!token) {
                throw new Error('Vui lòng đăng nhập lại để tiếp tục.');
            }
            
            const { data: response } = await axios.delete(`${API_URL}/products/${productId}/images/${imageId}`, {
                headers: { Authorization: `Bearer ${token}` },
                withCredentials: true
            });
            
            if (response.success) {
                message.success('Xóa hình ảnh thành công');
                await get().fetchProductDetails(productId);
                return response;
            } else {
                message.error(response.message || 'Không thể xóa hình ảnh');
                return response;
            }
        } catch (error) {
            const errorMessage = error.response?.data?.message || 'Không thể xóa hình ảnh';
            message.error(errorMessage);
            throw error;
        }
    },

    // Export/Import functions
    exportProducts: async (format = 'csv', options = {}) => {
        try {
            const token = localStorage.getItem('accessToken');
            if (!token) {
                throw new Error('Vui lòng đăng nhập lại để tiếp tục.');
            }
            
            const response = await axios.get(`${API_URL}/products/export`, {
                params: { format, ...options },
                headers: { Authorization: `Bearer ${token}` },
                responseType: 'blob',
                withCredentials: true
            });
            
            // Create download link
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `products.${format}`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
            
            message.success('Xuất dữ liệu thành công');
            return true;
        } catch (error) {
            const errorMessage = error.response?.data?.message || 'Không thể xuất dữ liệu';
            message.error(errorMessage);
            return false;
        }
    },

    importProducts: async (file, options = {}) => {
        set({ loading: true });
        try {
            const token = localStorage.getItem('accessToken');
            if (!token) {
                throw new Error('Vui lòng đăng nhập lại để tiếp tục.');
            }
            
            const formData = new FormData();
            formData.append('file', file);
            formData.append('options', JSON.stringify(options));
            
            const { data: response } = await axios.post(`${API_URL}/products/import`, formData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data'
                },
                withCredentials: true
            });
            
            if (response.success) {
                message.success(`Nhập dữ liệu thành công: ${response.data.imported} sản phẩm`);
                await get().fetchProducts();
                return response;
            } else {
                message.error(response.message || 'Không thể nhập dữ liệu');
                return response;
            }
        } catch (error) {
            const errorMessage = error.response?.data?.message || 'Không thể nhập dữ liệu';
            message.error(errorMessage);
            throw error;
        } finally {
            set({ loading: false });
        }
    },

    // Clear functions
    clearProductDetails: () => {
        set({ 
            productDetails: null, 
            productImages: [],
            stockInfo: null 
        });
    },

    clearError: () => {
        set({ error: null });
    }
}));

export default useProductStore; 