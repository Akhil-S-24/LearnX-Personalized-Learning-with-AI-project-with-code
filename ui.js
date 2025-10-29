/**
 * Student Performance Analyzer - UI Module
 * Handles all UI interactions and DOM manipulation
 */

class UI {
    constructor() {
        this.elements = this.initializeElements();
        this.state = {
            students: [],
            clusterStats: {},
            filteredStudents: [],
            currentStudent: null,
            isLoading: false
        };
        this.setupEventListeners();
    }

    /**
     * Initialize DOM elements
     * @returns {Object} DOM elements
     */
    initializeElements() {
        return {
            // Forms
            addStudentForm: document.getElementById('addStudentForm'),
            studentName: document.getElementById('studentName'),
            mathScore: document.getElementById('mathScore'),
            scienceScore: document.getElementById('scienceScore'),
            englishScore: document.getElementById('englishScore'),
            historyScore: document.getElementById('historyScore'),
            
            // Display areas
            studentsList: document.getElementById('studentsList'),
            clusterStats: document.getElementById('clusterStats'),
            totalStudents: document.getElementById('totalStudents'),
            
            // Controls
            searchInput: document.getElementById('searchInput'),
            clusterFilter: document.getElementById('clusterFilter'),
            sortSelect: document.getElementById('sortSelect'),
            
            // Modal
            studentModal: document.getElementById('studentModal'),
            modalContent: document.getElementById('modalContent'),
            modalTitle: document.getElementById('modalTitle'),
            
            // Loading
            loadingOverlay: document.getElementById('loadingOverlay'),
            
            // Notifications
            notificationContainer: document.getElementById('notificationContainer'),
            
            // No results
            noResultsMessage: document.getElementById('noResultsMessage')
        };
    }

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        // Form submission
        this.elements.addStudentForm.addEventListener('submit', (e) => {
            this.handleAddStudent(e);
        });

        // Real-time score indicators
        [this.elements.mathScore, this.elements.scienceScore, 
         this.elements.englishScore, this.elements.historyScore].forEach(input => {
            input.addEventListener('input', (e) => {
                this.updateScoreIndicator(e.target);
            });
        });

        // Search and filter
        this.elements.searchInput.addEventListener('input', 
            Utils.debounce(() => this.filterStudents(), 300)
        );
        
        this.elements.clusterFilter.addEventListener('change', () => {
            this.filterStudents();
        });
        
        this.elements.sortSelect.addEventListener('change', () => {
            this.sortStudents();
        });

        // Modal close
        this.elements.studentModal.addEventListener('click', (e) => {
            if (e.target === this.elements.studentModal) {
                this.closeModal();
            }
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeModal();
            }
        });
    }

    /**
     * Handle add student form submission
     * @param {Event} event - Form submit event
     */
    async handleAddStudent(event) {
        event.preventDefault();
        
        if (!this.validateForm()) {
            return;
        }

        const studentData = this.getFormData();
        
        try {
            this.showLoading(true);
            const response = await api.addStudent(studentData);
            
            this.state.students = response.students;
            this.state.clusterStats = response.cluster_stats;
            
            this.renderStudents();
            this.renderClusterStats();
            this.updateStats();
            this.clearForm();
            
            this.showNotification('Student added successfully!', 'success');
            
        } catch (error) {
            this.showNotification(`Error: ${error.message}`, 'error');
        } finally {
            this.showLoading(false);
        }
    }

    /**
     * Validate form data
     * @returns {boolean} Is valid
     */
    validateForm() {
        let isValid = true;
        
        // Clear previous errors
        this.clearFormErrors();
        
        // Validate name
        if (!this.elements.studentName.value.trim()) {
            this.showFieldError('studentName', 'Student name is required');
            isValid = false;
        }
        
        // Validate scores
        const scoreInputs = [
            { input: this.elements.mathScore, name: 'math' },
            { input: this.elements.scienceScore, name: 'science' },
            { input: this.elements.englishScore, name: 'english' },
            { input: this.elements.historyScore, name: 'history' }
        ];
        
        scoreInputs.forEach(({ input, name }) => {
            const score = parseInt(input.value);
            if (isNaN(score) || score < 0 || score > 100) {
                this.showFieldError(name + 'Score', 'Score must be between 0-100');
                isValid = false;
            }
        });
        
        return isValid;
    }

    /**
     * Get form data
     * @returns {Object} Form data
     */
    getFormData() {
        return {
            name: this.elements.studentName.value.trim(),
            math: parseInt(this.elements.mathScore.value),
            science: parseInt(this.elements.scienceScore.value),
            english: parseInt(this.elements.englishScore.value),
            history: parseInt(this.elements.historyScore.value)
        };
    }

    /**
     * Clear form
     */
    clearForm() {
        this.elements.addStudentForm.reset();
        this.clearScoreIndicators();
    }

    /**
     * Clear form errors
     */
    clearFormErrors() {
        const errorElements = document.querySelectorAll('.form-error');
        errorElements.forEach(el => el.style.display = 'none');
    }

    /**
     * Show field error
     * @param {string} fieldName - Field name
     * @param {string} message - Error message
     */
    showFieldError(fieldName, message) {
        const errorElement = document.getElementById(fieldName + 'Error');
        if (errorElement) {
            errorElement.textContent = message;
            errorElement.style.display = 'block';
        }
    }

    /**
     * Update score indicator
     * @param {HTMLInputElement} input - Score input element
     */
    updateScoreIndicator(input) {
        const score = parseInt(input.value);
        const indicator = document.getElementById(input.id.replace('Score', 'Indicator'));
        
        if (indicator) {
            indicator.className = 'score-indicator';
            
            if (!isNaN(score)) {
                const level = Utils.getPerformanceLevel(score);
                indicator.classList.add(level);
            }
        }
    }

    /**
     * Clear score indicators
     */
    clearScoreIndicators() {
        const indicators = document.querySelectorAll('.score-indicator');
        indicators.forEach(indicator => {
            indicator.className = 'score-indicator';
        });
    }

    /**
     * Load students data
     */
    async loadStudents() {
        try {
            this.showLoading(true);
            const response = await api.getStudents();
            
            this.state.students = response.students;
            this.state.clusterStats = response.cluster_stats;
            this.state.filteredStudents = [...this.state.students];
            
            this.renderStudents();
            this.renderClusterStats();
            this.updateStats();
            
        } catch (error) {
            this.showNotification(`Error loading data: ${error.message}`, 'error');
        } finally {
            this.showLoading(false);
        }
    }

    /**
     * Render students list
     */
    renderStudents() {
        if (this.state.filteredStudents.length === 0) {
            this.elements.studentsList.innerHTML = '';
            this.elements.noResultsMessage.style.display = 'block';
            return;
        }

        this.elements.noResultsMessage.style.display = 'none';
        
        this.elements.studentsList.innerHTML = this.state.filteredStudents
            .map(student => this.createStudentCard(student))
            .join('');
    }

    /**
     * Create student card HTML
     * @param {Object} student - Student data
     * @returns {string} HTML string
     */
    createStudentCard(student) {
        const avgScore = Utils.calculateAverageScore(student);
        const clusterClass = Utils.getClusterClass(student.cluster);
        const clusterName = Utils.getClusterName(student.cluster);
        
        return `
            <div class="student-card ${clusterClass}" onclick="ui.showStudentDetails(${student.id})">
                <button class="view-details-btn" onclick="event.stopPropagation(); ui.showStudentDetails(${student.id})">
                    <i class="fas fa-eye"></i> View Details
                </button>
                
                <div class="student-header">
                    <div class="student-name">${Utils.sanitizeHTML(student.name)}</div>
                    <div class="cluster-badge ${clusterClass}">${clusterName}</div>
                </div>
                
                <div class="scores-mini-grid">
                    <div class="score-mini-item">
                        <div class="score-mini-label">Math</div>
                        <div class="score-mini-value ${Utils.getPerformanceLevel(student.math)}">${student.math}</div>
                    </div>
                    <div class="score-mini-item">
                        <div class="score-mini-label">Science</div>
                        <div class="score-mini-value ${Utils.getPerformanceLevel(student.science)}">${student.science}</div>
                    </div>
                    <div class="score-mini-item">
                        <div class="score-mini-label">English</div>
                        <div class="score-mini-value ${Utils.getPerformanceLevel(student.english)}">${student.english}</div>
                    </div>
                    <div class="score-mini-item">
                        <div class="score-mini-label">History</div>
                        <div class="score-mini-value ${Utils.getPerformanceLevel(student.history)}">${student.history}</div>
                    </div>
                </div>
                
                <div class="recommendation-preview">
                    <strong>Top Recommendation:</strong> 
                    ${student.recommendations && student.recommendations.length > 0 
                        ? Utils.sanitizeHTML(student.recommendations[0].message) 
                        : 'No recommendations available'}
                </div>
            </div>
        `;
    }

    /**
     * Render cluster statistics
     */
    renderClusterStats() {
        const clusterNames = ['High Performers', 'Average Performers', 'Low Performers'];
        const clusterClasses = ['high-performers', 'average-performers', 'low-performers'];
        
        this.elements.clusterStats.innerHTML = Object.keys(this.state.clusterStats)
            .map((clusterId, index) => {
                const cluster = this.state.clusterStats[clusterId];
                return `
                    <div class="cluster-item ${clusterClasses[index]}">
                        <div class="cluster-title">
                            <i class="fas fa-users"></i>
                            ${clusterNames[index]} (${cluster.count} students)
                        </div>
                        <div class="cluster-stats-grid-inner">
                            <div class="stat-row">
                                <span class="stat-label">Math:</span>
                                <span class="stat-value">${Utils.formatNumber(cluster.math)}</span>
                            </div>
                            <div class="stat-row">
                                <span class="stat-label">Science:</span>
                                <span class="stat-value">${Utils.formatNumber(cluster.science)}</span>
                            </div>
                            <div class="stat-row">
                                <span class="stat-label">English:</span>
                                <span class="stat-value">${Utils.formatNumber(cluster.english)}</span>
                            </div>
                            <div class="stat-row">
                                <span class="stat-label">History:</span>
                                <span class="stat-value">${Utils.formatNumber(cluster.history)}</span>
                            </div>
                            <div class="stat-row">
                                <span class="stat-label"><strong>Average:</strong></span>
                                <span class="stat-value"><strong>${Utils.formatNumber(cluster.avg_score)}</strong></span>
                            </div>
                        </div>
                    </div>
                `;
            }).join('');
    }

    /**
     * Update statistics display
     */
    updateStats() {
        this.elements.totalStudents.textContent = this.state.students.length;
    }

    /**
     * Filter students based on search and cluster filter
     */
    filterStudents() {
        const searchTerm = this.elements.searchInput.value.toLowerCase();
        const selectedCluster = this.elements.clusterFilter.value;
        
        this.state.filteredStudents = this.state.students.filter(student => {
            const matchesSearch = student.name.toLowerCase().includes(searchTerm);
            const matchesCluster = selectedCluster === '' || student.cluster.toString() === selectedCluster;
            return matchesSearch && matchesCluster;
        });
        
        this.renderStudents();
    }

    /**
     * Sort students
     */
    sortStudents() {
        const sortBy = this.elements.sortSelect.value;
        
        this.state.filteredStudents.sort((a, b) => {
            switch (sortBy) {
                case 'name':
                    return a.name.localeCompare(b.name);
                case 'avg_score':
                    return Utils.calculateAverageScore(b) - Utils.calculateAverageScore(a);
                case 'cluster':
                    return a.cluster - b.cluster;
                default:
                    return 0;
            }
        });
        
        this.renderStudents();
    }

    /**
     * Show student details in modal
     * @param {number} studentId - Student ID
     */
    async showStudentDetails(studentId) {
        try {
            this.showLoading(true);
            const response = await api.getStudentDetails(studentId);
            
            this.state.currentStudent = response.student;
            this.renderStudentModal();
            this.showModal();
            
        } catch (error) {
            this.showNotification(`Error loading student details: ${error.message}`, 'error');
        } finally {
            this.showLoading(false);
        }
    }

    /**
     * Render student modal content
     */
    renderStudentModal() {
        const student = this.state.currentStudent;
        const avgScore = Utils.calculateAverageScore(student);
        
        this.elements.modalTitle.textContent = `${student.name} - Analysis`;
        
        this.elements.modalContent.innerHTML = `
            <div class="student-summary">
                <div class="summary-item">
                    <strong>Cluster:</strong> ${Utils.getClusterName(student.cluster)}
                </div>
                <div class="summary-item">
                    <strong>Average Score:</strong> ${Utils.formatNumber(avgScore)}
                </div>
            </div>
            
            <h3><i class="fas fa-chart-bar"></i> Subject Scores</h3>
            <div class="scores-grid">
                <div class="score-mini-item">
                    <div class="score-mini-label">Mathematics</div>
                    <div class="score-mini-value ${Utils.getPerformanceLevel(student.math)}">${student.math}</div>
                </div>
                <div class="score-mini-item">
                    <div class="score-mini-label">Science</div>
                    <div class="score-mini-value ${Utils.getPerformanceLevel(student.science)}">${student.science}</div>
                </div>
                <div class="score-mini-item">
                    <div class="score-mini-label">English</div>
                    <div class="score-mini-value ${Utils.getPerformanceLevel(student.english)}">${student.english}</div>
                </div>
                <div class="score-mini-item">
                    <div class="score-mini-label">History</div>
                    <div class="score-mini-value ${Utils.getPerformanceLevel(student.history)}">${student.history}</div>
                </div>
            </div>
            
            <h3><i class="fas fa-lightbulb"></i> AI Recommendations</h3>
            <div class="recommendations-list">
                ${student.recommendations ? student.recommendations.map(rec => `
                    <div class="recommendation-item ${rec.type} priority-${rec.priority}">
                        <div class="recommendation-type">${Utils.sanitizeHTML(rec.type)}</div>
                        <div class="recommendation-subject">${Utils.sanitizeHTML(rec.subject)}</div>
                        <div class="recommendation-message">${Utils.sanitizeHTML(rec.message)}</div>
                        ${rec.action ? `<div class="recommendation-action">${Utils.sanitizeHTML(rec.action)}</div>` : ''}
                    </div>
                `).join('') : '<p>No recommendations available</p>'}
            </div>
        `;
    }

    /**
     * Show modal
     */
    showModal() {
        this.elements.studentModal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }

    /**
     * Close modal
     */
    closeModal() {
        this.elements.studentModal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }

    /**
     * Show loading overlay
     * @param {boolean} show - Show or hide loading
     */
    showLoading(show) {
        this.elements.loadingOverlay.style.display = show ? 'flex' : 'none';
        this.state.isLoading = show;
    }

    /**
     * Show notification
     * @param {string} message - Notification message
     * @param {string} type - Notification type
     */
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${this.getNotificationIcon(type)}"></i>
                <span>${Utils.sanitizeHTML(message)}</span>
            </div>
            <button class="notification-close" onclick="this.parentElement.remove()">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        this.elements.notificationContainer.appendChild(notification);
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 5000);
    }

    /**
     * Get notification icon based on type
     * @param {string} type - Notification type
     * @returns {string} Icon class
     */
    getNotificationIcon(type) {
        const icons = {
            success: 'check-circle',
            error: 'exclamation-circle',
            warning: 'exclamation-triangle',
            info: 'info-circle'
        };
        return icons[type] || 'info-circle';
    }
}

// Create global UI instance
window.ui = new UI();
