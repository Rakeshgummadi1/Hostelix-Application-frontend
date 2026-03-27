import axiosInstance from "./axiosInstance";

/**
 * Announcement Service - Handles property notifications and targeted updates
 */
const announcementService = {
    /**
     * Post a new announcement (Owner only)
     * @param {Object} request - { title, description, type, target, floorId, roomId, residentId, hostelId }
     */
    createAnnouncement: async (request) => {
        try {
            const response = await axiosInstance.post("/announcements/create", request);
            return response.data;
        } catch (error) {
            throw error.response?.data || error;
        }
    },

    /**
     * Get all announcements for a specific hostel (Owner view)
     */
    getHostelAnnouncements: async (hostelId) => {
        try {
            const response = await axiosInstance.get(`/announcements/hostel/${hostelId}`);
            return response.data;
        } catch (error) {
            throw error.response?.data || error;
        }
    },

    /**
     * Get relevant announcements for a resident (Resident view)
     */
    getResidentAnnouncements: async (residentId) => {
        try {
            const response = await axiosInstance.get(`/announcements/resident/${residentId}`);
            return response.data;
        } catch (error) {
            throw error.response?.data || error;
        }
    },

    /**
     * Delete an announcement (Owner only)
     */
    deleteAnnouncement: async (id) => {
        try {
            const response = await axiosInstance.delete(`/announcements/${id}`);
            return response.data;
        } catch (error) {
            throw error.response?.data || error;
        }
    },
};

export default announcementService;
