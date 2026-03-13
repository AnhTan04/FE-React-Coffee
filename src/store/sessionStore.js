import { create } from 'zustand';
import axios from 'axios';
import { API_URL } from '../configs/api';
import { message } from 'antd';

const useSessionStore = create((set, get) => ({
    sessions: [],
    currentSession: null,
    sessionStats: null,
    loading: false,
    error: null,
    pagination: {
        current: 1,
        pageSize: 10,
        total: 0,
        totalPages: 0
    },
    
    // Fetch all sessions
    fetchSessions: async (page = 1, limit = 10, filter = 'all') => {
        set({ loading: true });
        try {
            const token = localStorage.getItem('accessToken');
            if (!token) {
                throw new Error('Vui lòng đăng nhập lại để tiếp tục.');
            }

            const { data: response } = await axios.get(`${API_URL}/sessions/list`, {
                params: { page, limit, filter },
                headers: { 
                    Authorization: `Bearer ${token}` 
                },
                withCredentials: true
            });

            if (response.success) {
                const { sessions, pagination } = response.data;
                set({
                    sessions,
                    pagination: {
                        current: parseInt(pagination.page) || 1,
                        pageSize: parseInt(pagination.limit) || 10,
                        total: parseInt(pagination.total) || 0,
                        totalPages: parseInt(pagination.totalPages) || 0
                    },
                    loading: false,
                    error: null
                });
            } else {
                message.error(response.message || 'Không thể lấy danh sách session');
                set({ loading: false, error: response.message });
            }
        } catch (error) {
            message.error(error.response?.data?.message || 'Không thể lấy danh sách session');
            set({ 
                loading: false, 
                error: error.message 
            });
        }
    },

    // Fetch session details by ID
    fetchSessionDetails: async (sessionId) => {
        set({ loading: true });
        try {
            const token = localStorage.getItem('accessToken');
            if (!token) {
                throw new Error('Vui lòng đăng nhập lại để tiếp tục.');
            }

            const { data: response } = await axios.get(`${API_URL}/sessions/detail/${sessionId}`, {
                headers: { 
                    Authorization: `Bearer ${token}` 
                },
                withCredentials: true
            });

            if (response.success) {
                set({
                    currentSession: response.data,
                    loading: false,
                    error: null
                });
                return response.data;
            } else {
                message.error(response.message || 'Không thể lấy thông tin session');
                set({ loading: false, error: response.message });
                return null;
            }
        } catch (error) {
            message.error(error.response?.data?.message || 'Không thể lấy thông tin session');
            set({ 
                loading: false, 
                error: error.message 
            });
            return null;
        }
    },

    // Delete session by ID
    deleteSession: async (sessionId) => {
        set({ loading: true });
        try {
            const token = localStorage.getItem('accessToken');
            if (!token) {
                throw new Error('Vui lòng đăng nhập lại để tiếp tục.');
            }

            const { data: response } = await axios.delete(`${API_URL}/sessions/${sessionId}`, {
                headers: { 
                    Authorization: `Bearer ${token}` 
                },
                withCredentials: true
            });

            if (response.success) {
                message.success('Xóa session thành công');
                // Update sessions list by removing the deleted session
                set(state => ({
                    sessions: state.sessions.filter(session => session.sessionId !== sessionId),
                    loading: false,
                    error: null
                }));
                return true;
            } else {
                message.error(response.message || 'Không thể xóa session');
                set({ loading: false, error: response.message });
                return false;
            }
        } catch (error) {
            message.error(error.response?.data?.message || 'Không thể xóa session');
            set({ 
                loading: false, 
                error: error.message 
            });
            return false;
        }
    },

    // Cleanup old sessions
    cleanupSessions: async (days = 30) => {
        set({ loading: true });
        try {
            const token = localStorage.getItem('accessToken');
            if (!token) {
                throw new Error('Vui lòng đăng nhập lại để tiếp tục.');
            }

            const { data: response } = await axios.delete(`${API_URL}/sessions/cleanup/${days}`, {
                headers: { 
                    Authorization: `Bearer ${token}` 
                },
                withCredentials: true
            });

            if (response.success) {
                message.success(`Đã dọn dẹp các session không hoạt động trong ${days} ngày qua`);
                // Refresh the session list after cleanup
                await get().fetchSessions();
                return true;
            } else {
                message.error(response.message || 'Không thể dọn dẹp session');
                set({ loading: false, error: response.message });
                return false;
            }
        } catch (error) {
            message.error(error.response?.data?.message || 'Không thể dọn dẹp session');
            set({ 
                loading: false, 
                error: error.message 
            });
            return false;
        }
    },

    // Get session statistics
    fetchSessionStats: async () => {
        set({ loading: true });
        try {
            const token = localStorage.getItem('accessToken');
            if (!token) {
                throw new Error('Vui lòng đăng nhập lại để tiếp tục.');
            }

            const { data: response } = await axios.get(`${API_URL}/sessions/stats`, {
                headers: { 
                    Authorization: `Bearer ${token}` 
                },
                withCredentials: true
            });

            if (response.success) {
                set({
                    sessionStats: response.data,
                    loading: false,
                    error: null
                });
                return response.data;
            } else {
                message.error(response.message || 'Không thể lấy thống kê session');
                set({ loading: false, error: response.message });
                return null;
            }
        } catch (error) {
            message.error(error.response?.data?.message || 'Không thể lấy thống kê session');
            set({ 
                loading: false, 
                error: error.message 
            });
            return null;
        }
    }
}));

export default useSessionStore;