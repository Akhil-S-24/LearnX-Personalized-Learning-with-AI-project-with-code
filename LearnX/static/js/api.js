/**
 * Student Performance Analyzer - API Module
 * Handles all API communication with the backend
 */

class API {
    constructor() {
        this.baseURL = '';
        this.defaultHeaders = {
            'Content-Type': 'application/json',
        };
    }

    /**
     * Make HTTP request
     * @param {string} url - Request URL
     * @param {Object} options - Request options
     * @returns {Promise} Response promise
     */
    async request(url, options = {}) {
        const config = {
            headers: { ...this.defaultHeaders, ...options.headers },
            ...options
        };

        try {
            const response = await fetch(url, config);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            
            if (!data.success) {
                throw new Error(data.error || 'Request failed');
            }

            return data;
        } catch (error) {
            console.error('API request failed:', error);
            throw error;
        }
    }

    /**
     * GET request
     * @param {string} endpoint - API endpoint
     * @param {Object} params - Query parameters
     * @returns {Promise} Response promise
     */
    async get(endpoint, params = {}) {
        const url = new URL(endpoint, this.baseURL);
        Object.keys(params).forEach(key => {
            if (params[key] !== null && params[key] !== undefined) {
                url.searchParams.append(key, params[key]);
            }
        });

        return this.request(url.toString());
    }

    /**
     * POST request
     * @param {string} endpoint - API endpoint
     * @param {Object} data - Request data
     * @returns {Promise} Response promise
     */
    async post(endpoint, data = {}) {
        return this.request(endpoint, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    /**
     * PUT request
     * @param {string} endpoint - API endpoint
     * @param {Object} data - Request data
     * @returns {Promise} Response promise
     */
    async put(endpoint, data = {}) {
        return this.request(endpoint, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    }

    /**
     * DELETE request
     * @param {string} endpoint - API endpoint
     * @returns {Promise} Response promise
     */
    async delete(endpoint) {
        return this.request(endpoint, {
            method: 'DELETE'
        });
    }

    // Specific API methods for the application

    /**
     * Get all students with clustering analysis
     * @returns {Promise} Students data
     */
    async getStudents() {
        return this.get('/api/students');
    }

    /**
     * Add a new student
     * @param {Object} studentData - Student data
     * @returns {Promise} Updated students data
     */
    async addStudent(studentData) {
        return this.post('/api/add_student', studentData);
    }

    /**
     * Get detailed analysis for a specific student
     * @param {number} studentId - Student ID
     * @returns {Promise} Student details
     */
    async getStudentDetails(studentId) {
        return this.get(`/api/student/${studentId}`);
    }

    /**
     * Get cluster information and statistics
     * @returns {Promise} Cluster statistics
     */
    async getClusterInfo() {
        return this.get('/api/clusters');
    }

    /**
     * Health check
     * @returns {Promise} Health status
     */
    async healthCheck() {
        return this.get('/api/health');
    }
}

// Create global API instance
window.api = new API();
