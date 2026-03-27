import axiosInstance from "./axiosInstance";

/**
 * Maps the local UI room type to the backend enum value
 */
const roomTypeMap = {
    "1-sharing": "SINGLE",
    "2-sharing": "DOUBLE",
    "3-sharing": "TRIPLE",
    "4-sharing": "FOUR_SHARING",
    "5-sharing": "FIVE_SHARING"
};

/**
 * HostelService - Handles hostel/PG configuration API calls
 */
const hostelService = {
    /**
     * Save / update PG configuration
     * @param {number} ownerId
     * @param {Object} config  { propertyName, location, floors[] }
     */
    saveConfig: async (ownerId, config) => {
        const payload = {};

        if (config.propertyName) payload.name = config.propertyName;
        if (config.location) payload.location = config.location;

        if (config.floors && config.floors.length > 0) {
            payload.floors = config.floors.map((floor) => ({
                floorName: floor.name,
                floorNumber: floor.floorNo,
                rooms: floor.rooms.map((room) => ({
                    roomNumber: room.roomNo,
                    roomType: roomTypeMap[room.type] ?? room.type,
                })),
            }));
        }

        const response = await axiosInstance.post(
            `/hostel/config?ownerId=${ownerId}`,
            payload
        );
        return response.data;
    },

    /**
     * Get existing PG configuration for an owner
     * @param {number} ownerId
     */
    getConfig: async (ownerId) => {
        const response = await axiosInstance.get(`/hostel/config`, {
            params: { ownerId }
        });
        return response.data;
    },

    /**
     * Alias for getConfig (Used in Announcement Management)
     */
    getHostelConfig: async (ownerId) => {
        const response = await axiosInstance.get(`/hostel/config`, {
            params: { ownerId }
        });
        return response.data;
    },

    /**
     * Get detailed property occupancy status
     * @param {number} ownerId
     * @param {Object} filters { search, status, roomType }
     */
    getStatus: async (ownerId, filters = {}) => {
        const response = await axiosInstance.get(`/hostel/status`, {
            params: { ownerId, ...filters }
        });
        return response.data;
    },

    /**
     * Get summarized occupancy statistics
     * @param {number} ownerId
     */
    getStats: async (ownerId) => {
        const response = await axiosInstance.get(`/hostel/stats`, {
            params: { ownerId }
        });
        return response.data;
    },
};


export default hostelService;
