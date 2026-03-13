import { create } from 'zustand';
import axios from 'axios';
import { API_URL } from '../configs/api';
import { message } from 'antd';

const useOrderStore = create((set, get) => ({
    orders: [],
    currentOrder: null,
    orderStatuses: [],
    loading: false,
    error: null,
    pagination: {
        current: 1,
        pageSize: 10,
        total: 0,
        totalPages: 0
    },

    // Fetch order statuses
    fetchOrderStatuses: async () => {
        try {
            const { data: response } = await axios.get(`${API_URL}/orders/statuses`, {
                withCredentials: true
            });

            if (response.success) {
                set({ orderStatuses: response.data.statuses });
                return response.data.statuses;
            } else {
                message.error(response.message || 'Không thể lấy danh sách trạng thái');
                return [];
            }
        } catch (error) {
            message.error(error.response?.data?.message || 'Không thể lấy danh sách trạng thái');
            return [];
        }
    },

    // Fetch order history
    fetchOrders: async (page = 1, pageSize = 10, status = '') => {
        set({ loading: true, error: null });
        try {
            const params = { page, limit: pageSize };
            if (status) params.status = status;

            const { data: response } = await axios.get(`${API_URL}/orders/history/session`, {
                params,
                withCredentials: true
            });

            if (response.success) {
                const { orders, pagination } = response.data;
                set({
                    orders,
                    pagination: {
                        current: parseInt(pagination.page) || 1,
                        pageSize: parseInt(pageSize) || 10,
                        total: parseInt(pagination.total) || 0,
                        totalPages: parseInt(pagination.totalPages) || 0
                    },
                    loading: false,
                    error: null
                });
            } else {
                message.error(response.message || 'Không thể lấy danh sách đơn hàng');
                set({ loading: false, error: response.message });
            }
        } catch (error) {
            message.error(error.response?.data?.message || 'Không thể lấy danh sách đơn hàng');
            set({
                loading: false,
                error: error.message,
                orders: []
            });
        }
    },

    // Create new order
    createOrder: async (orderData) => {
        set({ loading: true });
        try {
            const { data: response } = await axios.post(`${API_URL}/orders/create`, orderData, {
                withCredentials: true
            });

            if (response.success) {
                message.success(response.message || 'Tạo đơn hàng thành công');
                return response.data;
            } else {
                message.error(response.message || 'Không thể tạo đơn hàng');
                return null;
            }
        } catch (error) {
            message.error(error.response?.data?.message || 'Không thể tạo đơn hàng');
            throw error;
        } finally {
            set({ loading: false });
        }
    },

    // Get order details
    fetchOrderDetails: async (orderId) => {
        set({ loading: true });
        try {
            const { data: response } = await axios.get(`${API_URL}/orders/${orderId}`, {
                withCredentials: true
            });

            if (response.success) {
                set({ currentOrder: response.data });
                return response.data;
            } else {
                message.error(response.message || 'Không thể lấy thông tin đơn hàng');
                return null;
            }
        } catch (error) {
            message.error(error.response?.data?.message || 'Không thể lấy thông tin đơn hàng');
            throw error;
        } finally {
            set({ loading: false });
        }
    },

    // Update order status
    updateOrderStatus: async (orderId, status) => {
        set({ loading: true });
        try {
            const { data: response } = await axios.put(`${API_URL}/orders/${orderId}/status`, 
                { status },
                { withCredentials: true }
            );

            if (response.success) {
                message.success(response.message || 'Cập nhật trạng thái đơn hàng thành công');
                // Update order in list if exists
                set(state => ({
                    orders: state.orders.map(order =>
                        order.id === orderId ? { ...order, status: response.data.status } : order
                    )
                }));
                return response.data;
            } else {
                message.error(response.message || 'Không thể cập nhật trạng thái đơn hàng');
                return null;
            }
        } catch (error) {
            message.error(error.response?.data?.message || 'Không thể cập nhật trạng thái đơn hàng');
            throw error;
        } finally {
            set({ loading: false });
        }
    },

    // Cancel order
    cancelOrder: async (orderId) => {
        set({ loading: true });
        try {
            const { data: response } = await axios.put(`${API_URL}/orders/${orderId}/cancel`, null, {
                withCredentials: true
            });

            if (response.success) {
                message.success(response.message || 'Hủy đơn hàng thành công');
                // Update order status in list if exists
                set(state => ({
                    orders: state.orders.map(order =>
                        order.id === orderId ? { ...order, status: response.data.status } : order
                    )
                }));
                return response.data;
            } else {
                message.error(response.message || 'Không thể hủy đơn hàng');
                return null;
            }
        } catch (error) {
            message.error(error.response?.data?.message || 'Không thể hủy đơn hàng');
            throw error;
        } finally {
            set({ loading: false });
        }
    },

    // Helper function to get status code from status object or string
    getStatusCode: (status) => {
        if (typeof status === 'object' && status?.code) {
            return status.code;
        }
        return status || '';
    },

    // Helper function to get status label from status object or string
    getStatusLabel: (status) => {
        if (typeof status === 'object' && status?.label) {
            return status.label;
        }
        
        // Fallback to Vietnamese labels for backward compatibility
        const statusLabels = {
            pending: 'Chờ xử lý',
            processing: 'Đang xử lý',
            shipped: 'Đã giao cho vận chuyển',
            delivered: 'Đã giao hàng',
            cancelled: 'Đã hủy'
        };
        
        return statusLabels[status] || status || 'N/A';
    }
}));

export default useOrderStore; 