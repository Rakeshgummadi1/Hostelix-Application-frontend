import axiosInstance from "./axiosInstance";

const residentService = {
    // --- Resident-Specific Endpoints ---

    // Get personal dashboard summary (Stay, Payments, Complaints, Roommates)
    getDashboardSummary: async (residentId) => {
        try {
            const response = await axiosInstance.get(`/resident/dashboard/${residentId}`);
            return response.data;
        } catch (error) {
            throw error.response?.data || error.message;
        }
    },

    // Get personal profile details
    getProfile: async (residentId) => {
        try {
            const response = await axiosInstance.get(`/resident/profile/${residentId}`);
            return response.data;
        } catch (error) {
            throw error.response?.data || error.message;
        }
    },

    // --- Owner-Scoped Resident Management ---

    // Register Resident (Onboarding)
    registerResident: async (data) => {
        try {
            const response = await axiosInstance.post(`/owner/residents/register`, data);
            return response.data;
        } catch (error) {
            throw error.response?.data || error.message;
        }
    },

    // Get All Residents (Paginated)
    getAllResidents: async (hostelId, params = {}) => {
        try {
            const response = await axiosInstance.get(`/owner/residents/hostel/${hostelId}`, { params });
            return response.data;
        } catch (error) {
            throw error.response?.data || error.message;
        }
    },

    // Get Resident by ID (Owner side)
    getResidentById: async (residentId) => {
        try {
            const response = await axiosInstance.get(`/owner/residents/${residentId}`);
            return response.data;
        } catch (error) {
            throw error.response?.data || error.message;
        }
    },

    // Update Resident Details
    updateResident: async (residentId, data) => {
        try {
            const response = await axiosInstance.put(`/owner/residents/${residentId}`, data);
            return response.data;
        } catch (error) {
            throw error.response?.data || error.message;
        }
    },

    // Vacate Resident
    vacateResident: async (residentId) => {
        try {
            const response = await axiosInstance.delete(`/owner/residents/${residentId}/vacate`);
            return response.data;
        } catch (error) {
            throw error.response?.data || error.message;
        }
    },

    /**
     * Search residents with filters (Used in Announcement Targeting)
     */
    searchResidents: async (params) => {
        try {
            const response = await axiosInstance.get(`/owner/residents/search`, { params });
            return response.data;
        } catch (error) {
            throw error.response?.data || error.message;
        }
    },

    /**
     * Get available rooms for a hostel
     */
    getAvailableRooms: async (hostelId) => {
        try {
            const response = await axiosInstance.get(`/hostels/${hostelId}/rooms/available`);
            return response.data;
        } catch (error) {
            throw error.response?.data || error.message;
        }
    },

    /**
     * Get available beds for a room
     */
    getAvailableBeds: async (roomId) => {
        try {
            const response = await axiosInstance.get(`/rooms/${roomId}/beds/available`);
            return response.data;
        } catch (error) {
            throw error.response?.data || error.message;
        }
    }
};

export default residentService;
