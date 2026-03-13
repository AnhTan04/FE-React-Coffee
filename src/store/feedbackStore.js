import { create } from 'zustand';
import axios from 'axios';
import { API_URL } from '../configs/api';
import { message } from 'antd';

const useFeedbackStore = create((set, get) => ({
    feedback: [],
    currentFeedback: null,
    feedbackStats: null,
    subjects: [],
    statuses: [],
    loading: false,
    error: null,
    pagination: {
        current: 1,
        pageSize: 10,
        total: 0,
        totalPages: 0
    },

    // Fetch feedback subjects (public)
    fetchSubjects: async () => {
        try {
            const { data: response } = await axios.get(`${API_URL}/feedback/subjects`);

            if (response.success) {
                set({ subjects: response.data.subjects });
                return response.data.subjects;
            } else {
                message.error(response.message || 'Không thể lấy danh sách chủ đề');
                return [];
            }
        } catch (error) {
            message.error(error.response?.data?.message || 'Không thể lấy danh sách chủ đề');
            return [];
        }
    },

    // Fetch feedback statuses (public)
    fetchStatuses: async () => {
        try {
            const { data: response } = await axios.get(`${API_URL}/feedback/statuses`);

            if (response.success) {
                set({ statuses: response.data.statuses });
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

    // Create new feedback (public)
    createFeedback: async (feedbackData) => {
        set({ loading: true });
        try {
            const { data: response } = await axios.post(`${API_URL}/feedback`, feedbackData);

            if (response.success) {
                message.success(response.message || 'Gửi feedback thành công');
                return response.data;
            } else {
                message.error(response.message || 'Không thể gửi feedback');
                return null;
            }
        } catch (error) {
            message.error(error.response?.data?.message || 'Không thể gửi feedback');
            throw error;
        } finally {
            set({ loading: false });
        }
    },

    // Fetch feedback statistics (admin)
    fetchFeedbackStats: async () => {
        set({ loading: true });
        try {
            const token = localStorage.getItem('accessToken');
            if (!token) {
                throw new Error('Vui lòng đăng nhập lại để tiếp tục.');
            }

            const { data: response } = await axios.get(`${API_URL}/feedback/stats`, {
                headers: { 
                    Authorization: `Bearer ${token}` 
                },
                withCredentials: true
            });

            if (response.success) {
                set({
                    feedbackStats: response.data,
                    loading: false,
                    error: null
                });
                return response.data;
            } else {
                message.error(response.message || 'Không thể lấy thống kê feedback');
                set({ loading: false, error: response.message });
                return null;
            }
        } catch (error) {
            message.error(error.response?.data?.message || 'Không thể lấy thống kê feedback');
            set({ 
                loading: false, 
                error: error.message 
            });
            return null;
        }
    },

    // Fetch feedback list (admin)
    fetchFeedback: async (page = 1, limit = 10, filters = {}) => {
        set({ loading: true, error: null });
        try {
            const token = localStorage.getItem('accessToken');
            if (!token) {
                throw new Error('Vui lòng đăng nhập lại để tiếp tục.');
            }

            const params = { page, limit, ...filters };

            const { data: response } = await axios.get(`${API_URL}/feedback`, {
                params,
                headers: { 
                    Authorization: `Bearer ${token}` 
                },
                withCredentials: true
            });

            if (response.success) {
                const { feedback, total, totalPages } = response.data;
                set({
                    feedback,
                    pagination: {
                        current: parseInt(page) || 1,
                        pageSize: parseInt(limit) || 10,
                        total: parseInt(total) || 0,
                        totalPages: parseInt(totalPages) || 0
                    },
                    loading: false,
                    error: null
                });
            } else {
                message.error(response.message || 'Không thể lấy danh sách feedback');
                set({ loading: false, error: response.message });
            }
        } catch (error) {
            message.error(error.response?.data?.message || 'Không thể lấy danh sách feedback');
            set({
                loading: false,
                error: error.message,
                feedback: []
            });
        }
    },

    // Fetch feedback details (admin)
    fetchFeedbackDetails: async (feedbackId) => {
        set({ loading: true });
        try {
            const token = localStorage.getItem('accessToken');
            if (!token) {
                throw new Error('Vui lòng đăng nhập lại để tiếp tục.');
            }

            const { data: response } = await axios.get(`${API_URL}/feedback/${feedbackId}`, {
                headers: { 
                    Authorization: `Bearer ${token}` 
                },
                withCredentials: true
            });

            if (response.success) {
                set({ currentFeedback: response.data });
                return response.data;
            } else {
                message.error(response.message || 'Không thể lấy thông tin feedback');
                return null;
            }
        } catch (error) {
            message.error(error.response?.data?.message || 'Không thể lấy thông tin feedback');
            throw error;
        } finally {
            set({ loading: false });
        }
    },

    // Update feedback status and reply (admin)
    updateFeedbackStatus: async (feedbackId, statusData) => {
        set({ loading: true });
        try {
            const token = localStorage.getItem('accessToken');
            if (!token) {
                throw new Error('Vui lòng đăng nhập lại để tiếp tục.');
            }

            const { data: response } = await axios.put(
                `${API_URL}/feedback/${feedbackId}/status`, 
                statusData,
                {
                    headers: { 
                        Authorization: `Bearer ${token}` 
                    },
                    withCredentials: true
                }
            );

            if (response.success) {
                message.success(response.message || 'Cập nhật trạng thái feedback thành công');
                // Update feedback in list if exists
                set(state => ({
                    feedback: state.feedback.map(item =>
                        item.id === feedbackId ? { ...item, ...response.data } : item
                    ),
                    currentFeedback: response.data
                }));
                return response.data;
            } else {
                message.error(response.message || 'Không thể cập nhật trạng thái feedback');
                return null;
            }
        } catch (error) {
            message.error(error.response?.data?.message || 'Không thể cập nhật trạng thái feedback');
            throw error;
        } finally {
            set({ loading: false });
        }
    },

    // Update feedback (admin)
    updateFeedback: async (feedbackId, feedbackData) => {
        set({ loading: true });
        try {
            const token = localStorage.getItem('accessToken');
            if (!token) {
                throw new Error('Vui lòng đăng nhập lại để tiếp tục.');
            }

            const { data: response } = await axios.put(
                `${API_URL}/feedback/${feedbackId}`, 
                feedbackData,
                {
                    headers: { 
                        Authorization: `Bearer ${token}` 
                    },
                    withCredentials: true
                }
            );

            if (response.success) {
                message.success(response.message || 'Cập nhật feedback thành công');
                // Update feedback in list if exists
                set(state => ({
                    feedback: state.feedback.map(item =>
                        item.id === feedbackId ? { ...item, ...response.data } : item
                    ),
                    currentFeedback: response.data
                }));
                return response.data;
            } else {
                message.error(response.message || 'Không thể cập nhật feedback');
                return null;
            }
        } catch (error) {
            message.error(error.response?.data?.message || 'Không thể cập nhật feedback');
            throw error;
        } finally {
            set({ loading: false });
        }
    },

    // Delete feedback (admin)
    deleteFeedback: async (feedbackId) => {
        set({ loading: true });
        try {
            const token = localStorage.getItem('accessToken');
            if (!token) {
                throw new Error('Vui lòng đăng nhập lại để tiếp tục.');
            }

            const { data: response } = await axios.delete(`${API_URL}/feedback/${feedbackId}`, {
                headers: { 
                    Authorization: `Bearer ${token}` 
                },
                withCredentials: true
            });

            if (response.success) {
                message.success('Xóa feedback thành công');
                // Remove feedback from list
                set(state => ({
                    feedback: state.feedback.filter(item => item.id !== feedbackId)
                }));
                return true;
            } else {
                message.error(response.message || 'Không thể xóa feedback');
                return false;
            }
        } catch (error) {
            message.error(error.response?.data?.message || 'Không thể xóa feedback');
            return false;
        } finally {
            set({ loading: false });
        }
    },

    // Helper function to get subject label
    getSubjectLabel: (subjectValue) => {
        const state = get();
        const subject = state.subjects.find(s => s.value === subjectValue);
        return subject ? subject.label : subjectValue;
    },

    // Helper function to get status label
    getStatusLabel: (statusValue) => {
        const state = get();
        const status = state.statuses.find(s => s.value === statusValue);
        return status ? status.label : statusValue;
    }
}));

export default useFeedbackStore; 