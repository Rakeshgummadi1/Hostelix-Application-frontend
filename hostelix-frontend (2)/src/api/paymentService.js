import axiosInstance from "./axiosInstance";

const paymentService = {
    /**
     * Fetch paginated payments for a hostel
     * @param {number|string} hostelId 
     * @param {object} params { search, status, month, page, size }
     */
    getPayments: async (hostelId, params = {}) => {
        try {
            const response = await axiosInstance.get(`/owner/payments/hostel/${hostelId}`, { params });
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    /**
     * Get payment statistics for a hostel
     * @param {number|string} hostelId 
     * @param {string} currentMonth "MM-YYYY"
     */
    getPaymentStats: async (hostelId, currentMonth) => {
        try {
            const response = await axiosInstance.get(`/owner/payments/stats/hostel/${hostelId}`, {
                params: { currentMonth }
            });
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    /**
     * Record a manual payment
     * @param {object} paymentData { residentId, amount, billingMonth, paymentMethod, transactionId }
     */
    recordPayment: async (paymentData) => {
        try {
            const response = await axiosInstance.post(`/owner/payments/record`, paymentData);
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    /**
     * Get payment history for a specific resident (Owner view)
     * @param {number|string} residentId 
     */
    getResidentPayments: async (residentId) => {
        try {
            const response = await axiosInstance.get(`/owner/payments/resident/${residentId}`);
            return response.data;
        } catch (error) {
            throw error.response?.data || error.message;
        }
    },

    /**
     * Get personal payment history for the logged-in resident
     * @param {number|string} residentId 
     */
    getMyPaymentHistory: async (residentId) => {
        try {
            const response = await axiosInstance.get(`/resident/payments/history/${residentId}`);
            return response.data;
        } catch (error) {
            throw error.response?.data || error.message;
        }
    },

    /**
     * Create a Razorpay Order
     * @param {number} amount In Rupees
     * @param {number|string} residentId
     * @param {string} billingMonth "MM-YYYY"
     */
    createRazorpayOrder: async (amount, residentId, billingMonth) => {
        try {
            const response = await axiosInstance.post(`/payments/razorpay/create-order`, {
                amount,
                residentId,
                billingMonth
            });
            return response.data;
        } catch (error) {
            throw error.response?.data || error.message;
        }
    },

    /**
     * Verify Razorpay Payment Signature
     * @param {object} paymentDetails { razorpay_order_id, razorpay_payment_id, razorpay_signature }
     */
    verifyRazorpayPayment: async (paymentDetails) => {
        try {
            const response = await axiosInstance.post(`/payments/razorpay/verify`, paymentDetails);
            return response.data;
        } catch (error) {
            throw error.response?.data || error.message;
        }
    }
};

export default paymentService;
