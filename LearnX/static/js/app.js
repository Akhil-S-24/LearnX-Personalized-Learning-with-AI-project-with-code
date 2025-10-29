/**
 * Student Performance Analyzer - Main Application
 * Initializes and coordinates all application modules
 */

class StudentPerformanceApp {
    constructor() {
        this.api = window.api;
        this.ui = window.ui;
        this.utils = Utils;
        this.isInitialized = false;
    }

    /**
     * Initialize the application
     */
    async init() {
        try {
            console.log('Initializing Student Performance Analyzer...');
            
            // Check API health
            await this.checkHealth();
            
            // Load initial data
            await this.loadInitialData();
            
            // Setup additional event listeners
            this.setupAppEventListeners();
            
            this.isInitialized = true;
            console.log('Application initialized successfully');
            
        } catch (error) {
            console.error('Failed to initialize application:', error);
            this.ui.showNotification('Failed to initialize application. Please refresh the page.', 'error');
        }
    }

    /**
     * Check API health
     */
    async checkHealth() {
        try {
            const health = await this.api.healthCheck();
            console.log('API Health:', health);
        } catch (error) {
            console.warn('API health check failed:', error);
            // Continue anyway, might be a network issue
        }
    }

    /**
     * Load initial application data
     */
    async loadInitialData() {
        await this.ui.loadStudents();
    }

    /**
     * Setup application-wide event listeners
     */
    setupAppEventListeners() {
        // Window events
        window.addEventListener('resize', this.utils.throttle(() => {
            this.handleResize();
        }, 250));

        window.addEventListener('beforeunload', (e) => {
            if (this.ui.state.isLoading) {
                e.preventDefault();
                e.returnValue = 'Data is being processed. Are you sure you want to leave?';
            }
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            this.handleKeyboardShortcuts(e);
        });

        // Online/offline status
        window.addEventListener('online', () => {
            this.ui.showNotification('Connection restored', 'success');
        });

        window.addEventListener('offline', () => {
            this.ui.showNotification('Connection lost. Some features may not work.', 'warning');
        });
    }

    /**
     * Handle window resize
     */
    handleResize() {
        // Adjust UI elements based on screen size
        const isMobile = window.innerWidth < 768;
        
        if (isMobile) {
            // Mobile-specific adjustments
            this.adjustForMobile();
        } else {
            // Desktop-specific adjustments
            this.adjustForDesktop();
        }
    }

    /**
     * Adjust UI for mobile
     */
    adjustForMobile() {
        // Close modal if open on mobile
        if (this.ui.elements.studentModal.style.display === 'block') {
            // Keep modal open but adjust content
        }
    }

    /**
     * Adjust UI for desktop
     */
    adjustForDesktop() {
        // Desktop-specific adjustments
    }

    /**
     * Handle keyboard shortcuts
     * @param {KeyboardEvent} event - Keyboard event
     */
    handleKeyboardShortcuts(event) {
        // Ctrl/Cmd + K: Focus search
        if ((event.ctrlKey || event.metaKey) && event.key === 'k') {
            event.preventDefault();
            this.ui.elements.searchInput.focus();
        }

        // Ctrl/Cmd + N: Add new student
        if ((event.ctrlKey || event.metaKey) && event.key === 'n') {
            event.preventDefault();
            this.ui.elements.studentName.focus();
            this.ui.elements.addStudentSection.scrollIntoView({ behavior: 'smooth' });
        }

        // Escape: Close modal
        if (event.key === 'Escape') {
            this.ui.closeModal();
        }
    }

    /**
     * Get application statistics
     * @returns {Object} Application statistics
     */
    getStats() {
        return {
            totalStudents: this.ui.state.students.length,
            totalClusters: Object.keys(this.ui.state.clusterStats).length,
            filteredStudents: this.ui.state.filteredStudents.length,
            isLoading: this.ui.state.isLoading,
            isInitialized: this.isInitialized
        };
    }

    /**
     * Export student data
     * @param {string} format - Export format ('json' or 'csv')
     */
    exportData(format = 'json') {
        const data = this.ui.state.students;
        
        if (format === 'json') {
            this.downloadJSON(data, 'students_data.json');
        } else if (format === 'csv') {
            this.downloadCSV(data, 'students_data.csv');
        }
    }

    /**
     * Download JSON file
     * @param {Object} data - Data to export
     * @param {string} filename - Filename
     */
    downloadJSON(data, filename) {
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        this.downloadFile(blob, filename);
    }

    /**
     * Download CSV file
     * @param {Array} data - Data to export
     * @param {string} filename - Filename
     */
    downloadCSV(data, filename) {
        const headers = ['ID', 'Name', 'Math', 'Science', 'English', 'History', 'Cluster', 'Average Score'];
        const csvContent = [
            headers.join(','),
            ...data.map(student => [
                student.id,
                `"${student.name}"`,
                student.math,
                student.science,
                student.english,
                student.history,
                student.cluster,
                this.utils.formatNumber(this.utils.calculateAverageScore(student))
            ].join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv' });
        this.downloadFile(blob, filename);
    }

    /**
     * Download file
     * @param {Blob} blob - File blob
     * @param {string} filename - Filename
     */
    downloadFile(blob, filename) {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }

    /**
     * Reset application data
     */
    resetData() {
        if (confirm('Are you sure you want to reset all data? This action cannot be undone.')) {
            this.ui.state.students = [];
            this.ui.state.filteredStudents = [];
            this.ui.state.clusterStats = {};
            this.ui.renderStudents();
            this.ui.renderClusterStats();
            this.ui.updateStats();
            this.ui.showNotification('Data reset successfully', 'info');
        }
    }

    /**
     * Get application version
     * @returns {string} Version string
     */
    getVersion() {
        return '2.0.0';
    }

    /**
     * Get application info
     * @returns {Object} Application information
     */
    getAppInfo() {
        return {
            name: 'Student Performance Analyzer',
            version: this.getVersion(),
            description: 'AI-Powered Learning Insights & Recommendations',
            author: 'AI Assistant',
            features: [
                'Machine Learning Clustering',
                'AI-Powered Recommendations',
                'Real-time Analysis',
                'Responsive Design',
                'Data Export'
            ]
        };
    }
}

// Initialize application when DOM is loaded
document.addEventListener('DOMContentLoaded', async () => {
    // Create global app instance
    window.app = new StudentPerformanceApp();
    
    // Initialize the application
    await window.app.init();
    
    // Add some helpful global functions for debugging
    window.getAppStats = () => window.app.getStats();
    window.exportData = (format) => window.app.exportData(format);
    window.resetData = () => window.app.resetData();
    window.getAppInfo = () => window.app.getAppInfo();
    
    console.log('Student Performance Analyzer v' + window.app.getVersion() + ' ready!');
    console.log('Available commands: getAppStats(), exportData("json"|"csv"), resetData(), getAppInfo()');
});

// Handle unhandled promise rejections
window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', event.reason);
    if (window.ui) {
        window.ui.showNotification('An unexpected error occurred. Please refresh the page.', 'error');
    }
});

// Handle global errors
window.addEventListener('error', (event) => {
    console.error('Global error:', event.error);
    if (window.ui) {
        window.ui.showNotification('An error occurred. Please check the console for details.', 'error');
    }
});
