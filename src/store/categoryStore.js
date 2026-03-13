import { create } from 'zustand';
import axios from 'axios';
import { API_URL } from '../configs/api';
import { message } from 'antd';

const useCategoryStore = create((set, get) => ({
    categories: [],
    loading: false,
    error: null,
    pagination: {
        current: 1,
        pageSize: 10,
        total: 0,
        totalPages: 0
    },
    
    fetchCategories: async (page = 1, pageSize = 10, keyword = '') => {
        set({ loading: true, error: null });
        try {
            const token = localStorage.getItem('accessToken');
            if (!token) {
                throw new Error('Vui lòng đăng nhập lại để tiếp tục.');
            }
            
            const params = { page, pageSize };
            if (keyword && keyword.trim() !== '') {
                params.name = keyword.trim();
            }
            
            const { data: response } = await axios.get(`${API_URL}/categories`, {
                params,
                headers: { Authorization: `Bearer ${token}` },
                withCredentials: true
            });
            
            if (response.success) {
                const { categories, total, page: currentPage, totalPages } = response.data;
                set({ 
                    categories: categories || [], 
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
                message.error(response.message || 'Không thể lấy danh sách danh mục');
                set({ loading: false, error: response.message });
            }
        } catch (error) {
            message.error(error.response?.data?.message || 'Không thể lấy danh sách danh mục');
            set({ 
                loading: false, 
                error: error.message,
                categories: []
            });
        }
    },
    
    addCategory: async (categoryData) => {
        set({ loading: true });
        try {
            const token = localStorage.getItem('accessToken');
            if (!token) {
                throw new Error('Vui lòng đăng nhập lại để tiếp tục.');
            }
            
            const { data: response } = await axios.post(`${API_URL}/categories`, categoryData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                withCredentials: true
            });
            
            if (response.success) {
                message.success(response.message || 'Thêm danh mục thành công');
                await get().fetchCategories();
                return response;
            } else {
                message.error(response.message || 'Không thể thêm danh mục');
                return response;
            }
        } catch (error) {
            message.error(error.response?.data?.message || 'Không thể thêm danh mục');
            throw error;
        } finally {
            set({ loading: false });
        }
    },
    
    updateCategory: async (id, categoryData) => {
        set({ loading: true });
        try {
            const token = localStorage.getItem('accessToken');
            if (!token) {
                throw new Error('Vui lòng đăng nhập lại để tiếp tục.');
            }
            
            const { data: response } = await axios.put(`${API_URL}/categories/${id}`, categoryData, {
                headers: { 
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                withCredentials: true
            });
            
            if (response.success) {
                message.success(response.message || 'Cập nhật danh mục thành công');
                await get().fetchCategories();
                return response;
            } else {
                message.error(response.message || 'Không thể cập nhật danh mục');
                return response;
            }
        } catch (error) {
            message.error(error.response?.data?.message || 'Không thể cập nhật danh mục');
            throw error;
        } finally {
            set({ loading: false });
        }
    },
    
    deleteCategory: async (id) => {
        set({ loading: true });
        try {
            const token = localStorage.getItem('accessToken');
            if (!token) {
                throw new Error('Vui lòng đăng nhập lại để tiếp tục.');
            }
            
            const { data: response } = await axios.delete(`${API_URL}/categories/${id}`, {
                headers: { Authorization: `Bearer ${token}` },
                withCredentials: true
            });
            
            if (response.success) {
                message.success(response.message || 'Xóa danh mục thành công');
                await get().fetchCategories();
                return response;
            } else {
                message.error(response.message || 'Không thể xóa danh mục');
                return response;
            }
        } catch (error) {
            message.error(error.response?.data?.message || 'Không thể xóa danh mục');
            throw error;
        } finally {
            set({ loading: false });
        }
    }
}));

export default useCategoryStore;