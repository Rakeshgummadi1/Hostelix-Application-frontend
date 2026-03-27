import axiosInstance from "./axiosInstance";

/**
 * AuthService - Handles all authentication related API calls
 */
const authService = {
    /**
     * Owner Login
     * @param {Object} credentials { email, password }
     */
    ownerLogin: async (credentials) => {
        const response = await axiosInstance.post("/owner/login", {
            email: credentials.email,
            password: credentials.password,
        });
        return response.data;
    },

    /**
     * Owner Registration
     * @param {Object} userData { fullName, email, password, confirmPassword }
     */
    ownerRegister: async (userData) => {
        const response = await axiosInstance.post("/owner/register", {
            ownerName: userData.fullName,
            email: userData.email,
            password: userData.password,
            confirmPassword: userData.confirmPassword,
        });
        return response.data;
    },

    /**
     * Request password reset
     * @param {string} email
     */
    forgotPassword: async (email) => {
        const response = await axiosInstance.post("/owner/forgot-password", { email });
        return response.data;
    },

    /**
     * Send OTP to Resident
     * @param {string} phoneNumber
     */
    sendResidentOtp: async (phoneNumber) => {
        const response = await axiosInstance.post("/resident/send-otp", { phoneNumber });
        return response.data;
    },

    /**
     * Verify OTP and Login Resident
     * @param {Object} data { phoneNumber, otp }
     */
    verifyResidentOtp: async (data) => {
        const response = await axiosInstance.post("/resident/verify-otp", {
            phoneNumber: data.phoneNumber,
            otp: data.otp,
        });
        return response.data;
    },
};

export default authService;
