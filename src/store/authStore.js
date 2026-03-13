import { create } from 'zustand';
import axios from 'axios';
import { message } from 'antd';
import { API_URL } from '../configs/api';

const useAuthStore = create((set, get) => ({
    isAuth: false,
    adminProfile: null,
    loading: false,

    setAuth: (status) => set({ isAuth: status }),

    login: async (encryptedData) => {
        set({ loading: true });
        try {
            const { data: response } = await axios.post(`${API_URL}/users/login`, {
                email: encryptedData.email,
                password: encryptedData.password
            }, {
                withCredentials: true
            });

            if (response.success === true && response.data) {
                const { token, user } = response.data;

                if (!token) {
                    message.error('Missing token in response');
                    set({ loading: false });
                    return { result: false, msg: 'Missing token in response' };
                }

                localStorage.setItem('accessToken', token);
                localStorage.setItem('user', JSON.stringify(user));

                await get().fetchAdminProfile();

                set({ loading: false });
                return { result: true, msg: 'Login successful', user };
            } else {
                message.error(response?.message || 'Invalid credentials');
                set({ loading: false });
                return { result: false, msg: response?.message || 'Invalid credentials' };
            }
        } catch (error) {
            console.error('Login failed:', error.response?.data || error.message);
            message.error('Login failed');
            set({ loading: false });
            return { result: false, msg: 'Login failed' };
        }
    },

    fetchAdminProfile: async () => {
        try {
            const token = localStorage.getItem('accessToken');
            if (!token) {
                set({ isAuth: false, adminProfile: null });
                return;
            }

            const { data: response } = await axios.get(`${API_URL}/users/me`, {
                headers: {
                    Authorization: `Bearer ${token}`
                },
                withCredentials: true
            });

            if (response.success === true && response.data) {
                const { data } = response;
                set({ adminProfile: data, isAuth: true });
            } else {
                localStorage.removeItem('accessToken');
                set({ isAuth: false, adminProfile: null });
            }
        } catch (error) {
            console.error('Error fetching admin profile:', error.response?.data || error.message);
            localStorage.removeItem('accessToken');
            set({ isAuth: false, adminProfile: null });
        }
    },
    logout: () => {
        localStorage.removeItem('accessToken');
        set({ isAuth: false, adminProfile: null });
    },
}));

export default useAuthStore;