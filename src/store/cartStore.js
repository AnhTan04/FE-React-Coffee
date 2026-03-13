import { create } from 'zustand';
import { message } from 'antd';
import axios from 'axios';
import { API_URL } from '../configs/api';

const useCartStore = create((set, get) => ({
    cartItems: [],
    
    addToCart: (product) => {
        set((state) => {
            const existingItem = state.cartItems.find(item => item.id === product.id);
            
            if (existingItem) {
                return {
                    cartItems: state.cartItems.map(item =>
                        item.id === product.id
                            ? { ...item, quantity: item.quantity + 1 }
                            : item
                    )
                };
            }
            
            return {
                cartItems: [...state.cartItems, { ...product, quantity: 1 }]
            };
        });
        message.success('Thêm vào giỏ hàng thành công');
    },
    
    updateQuantity: (productId, quantity) => {
        if (quantity < 1) return;
        
        set((state) => ({
            cartItems: state.cartItems.map(item =>
                item.id === productId
                    ? { ...item, quantity }
                    : item
            )
        }));
    },
    
    removeFromCart: (productId) => {
        set((state) => ({
            cartItems: state.cartItems.filter(item => item.id !== productId)
        }));
        message.success('Đã xóa sản phẩm khỏi giỏ hàng');
    },
    
    clearCart: () => {
        set({ cartItems: [] });
    },

    // Admin cart management
    adminCarts: [],
    currentCart: null,
    cartStats: null,
    loading: false,
    error: null,
    pagination: {
        current: 1,
        pageSize: 10,
        total: 0,
        totalPages: 0
    },

    // Fetch all carts (admin)
    fetchAllCarts: async (page = 1, limit = 10) => {
        set({ loading: true });
        try {
            const token = localStorage.getItem('accessToken');
            if (!token) {
                throw new Error('Vui lòng đăng nhập lại để tiếp tục.');
            }

            const { data: response } = await axios.get(`${API_URL}/carts/list`, {
                params: { page, limit },
                headers: { 
                    Authorization: `Bearer ${token}` 
                },
                withCredentials: true
            });

            if (response.success) {
                const { carts, pagination } = response.data;
                set({
                    adminCarts: carts,
                    pagination: {
                        current: parseInt(pagination.page) || 1,
                        pageSize: parseInt(limit) || 10,
                        total: parseInt(pagination.total) || 0,
                        totalPages: parseInt(pagination.totalPages) || 0
                    },
                    loading: false,
                    error: null
                });
            } else {
                message.error(response.message || 'Không thể lấy danh sách giỏ hàng');
                set({ loading: false, error: response.message });
            }
        } catch (error) {
            message.error(error.response?.data?.message || 'Không thể lấy danh sách giỏ hàng');
            set({ 
                loading: false, 
                error: error.message 
            });
        }
    },

    // Fetch cart by session ID (admin)
    fetchCartBySessionId: async (sessionId) => {
        set({ loading: true });
        try {
            const token = localStorage.getItem('accessToken');
            if (!token) {
                throw new Error('Vui lòng đăng nhập lại để tiếp tục.');
            }

            const { data: response } = await axios.get(`${API_URL}/carts/session/${sessionId}`, {
                headers: { 
                    Authorization: `Bearer ${token}` 
                },
                withCredentials: true
            });

            if (response.success) {
                set({
                    currentCart: response.data,
                    loading: false,
                    error: null
                });
                return response.data;
            } else {
                message.error(response.message || 'Không thể lấy thông tin giỏ hàng');
                set({ loading: false, error: response.message });
                return null;
            }
        } catch (error) {
            message.error(error.response?.data?.message || 'Không thể lấy thông tin giỏ hàng');
            set({ 
                loading: false, 
                error: error.message 
            });
            return null;
        }
    },

    // Delete cart by session ID (admin)
    deleteCart: async (sessionId) => {
        set({ loading: true });
        try {
            const token = localStorage.getItem('accessToken');
            if (!token) {
                throw new Error('Vui lòng đăng nhập lại để tiếp tục.');
            }

            const { data: response } = await axios.delete(`${API_URL}/carts/session/${sessionId}`, {
                headers: { 
                    Authorization: `Bearer ${token}` 
                },
                withCredentials: true
            });

            if (response.success) {
                message.success('Xóa giỏ hàng thành công');
                // Update admin carts list by removing the deleted cart
                set(state => ({
                    adminCarts: state.adminCarts.filter(cart => cart.sessionId !== sessionId),
                    loading: false,
                    error: null
                }));
                return true;
            } else {
                message.error(response.message || 'Không thể xóa giỏ hàng');
                set({ loading: false, error: response.message });
                return false;
            }
        } catch (error) {
            message.error(error.response?.data?.message || 'Không thể xóa giỏ hàng');
            set({ 
                loading: false, 
                error: error.message 
            });
            return false;
        }
    },

    // Get cart statistics (admin)
    fetchCartStats: async () => {
        set({ loading: true });
        try {
            const token = localStorage.getItem('accessToken');
            if (!token) {
                throw new Error('Vui lòng đăng nhập lại để tiếp tục.');
            }

            const { data: response } = await axios.get(`${API_URL}/carts/stats`, {
                headers: { 
                    Authorization: `Bearer ${token}` 
                },
                withCredentials: true
            });

            if (response.success) {
                set({
                    cartStats: response.data,
                    loading: false,
                    error: null
                });
                return response.data;
            } else {
                message.error(response.message || 'Không thể lấy thống kê giỏ hàng');
                set({ loading: false, error: response.message });
                return null;
            }
        } catch (error) {
            message.error(error.response?.data?.message || 'Không thể lấy thống kê giỏ hàng');
            set({ 
                loading: false, 
                error: error.message 
            });
            return null;
        }
    }
}));

export default useCartStore;