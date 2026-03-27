import axiosInstance from "./axiosInstance";

const complaintService = {
    // --- Resident Endpoints ---

    // Raise a new ticket
    raiseTicket: async (residentId, complaintData) => {
        try {
            const response = await axiosInstance.post(`/complaints/resident/${residentId}`, complaintData);
            return response.data;
        } catch (error) {
            throw error.response?.data || error.message;
        }
    },

    // Get resident ticket history
    getResidentHistory: async (residentId, params = {}) => {
        try {
            const response = await axiosInstance.get(`/complaints/resident/${residentId}/history`, { params });
            return response.data;
        } catch (error) {
            throw error.response?.data || error.message;
        }
    },

    // --- Owner Endpoints ---

    // Get all complaints for a hostel (with filters/pagination)
    getHostelComplaints: async (hostelId, params = {}) => {
        try {
            const response = await axiosInstance.get(`/complaints/owner/hostel/${hostelId}`, { params });
            return response.data;
        } catch (error) {
            throw error.response?.data || error.message;
        }
    },

    // Update ticket status (OPEN, IN_PROGRESS, RESOLVED)
    updateStatus: async (complaintId, status, notes = null) => {
        try {
            const response = await axiosInstance.patch(`/complaints/${complaintId}/status`, null, {
                params: { status, notes }
            });
            return response.data;
        } catch (error) {
            throw error.response?.data || error.message;
        }
    },

    // Get dashboard stats
    getStats: async (hostelId) => {
        try {
            const response = await axiosInstance.get(`/complaints/stats/${hostelId}`);
            return response.data;
        } catch (error) {
            throw error.response?.data || error.message;
        }
    },

    // Get residents with pending issues
    getPendingResidents: async (hostelId) => {
        try {
            const response = await axiosInstance.get(`/complaints/owner/hostel/${hostelId}/pending-residents`);
            return response.data;
        } catch (error) {
            throw error.response?.data || error.message;
        }
    }
};

export default complaintService;
