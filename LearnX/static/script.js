// Global variables
let allStudents = [];
let clusterStats = {};

// DOM elements
const addStudentForm = document.getElementById('addStudentForm');
const studentsList = document.getElementById('studentsList');
const clusterStatsDiv = document.getElementById('clusterStats');
const searchInput = document.getElementById('searchInput');
const clusterFilter = document.getElementById('clusterFilter');
const studentModal = document.getElementById('studentModal');
const modalContent = document.getElementById('modalContent');
const loadingSpinner = document.getElementById('loadingSpinner');

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    loadStudents();
    setupEventListeners();
});

// Setup event listeners
function setupEventListeners() {
    addStudentForm.addEventListener('submit', handleAddStudent);
    searchInput.addEventListener('input', filterStudents);
    clusterFilter.addEventListener('change', filterStudents);
    
    // Modal close functionality
    const closeBtn = document.querySelector('.close');
    closeBtn.addEventListener('click', closeModal);
    window.addEventListener('click', function(event) {
        if (event.target === studentModal) {
            closeModal();
        }
    });
}

// Load students data
async function loadStudents() {
    showLoading(true);
    try {
        const response = await fetch('/api/students');
        const data = await response.json();
        allStudents = data.students;
        clusterStats = data.cluster_stats;
        renderStudents(allStudents);
        renderClusterStats(clusterStats);
    } catch (error) {
        console.error('Error loading students:', error);
        showError('Failed to load student data');
    } finally {
        showLoading(false);
    }
}

// Handle add student form submission
async function handleAddStudent(event) {
    event.preventDefault();
    
    const formData = new FormData(addStudentForm);
    const studentData = {
        name: formData.get('name'),
        math: formData.get('math'),
        science: formData.get('science'),
        english: formData.get('english'),
        history: formData.get('history')
    };
    
    showLoading(true);
    try {
        const response = await fetch('/api/add_student', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(studentData)
        });
        
        const data = await response.json();
        allStudents = data.students;
        clusterStats = data.cluster_stats;
        
        renderStudents(allStudents);
        renderClusterStats(clusterStats);
        addStudentForm.reset();
        
        // Show success message
        showSuccess(`Student ${studentData.name} added successfully!`);
        
    } catch (error) {
        console.error('Error adding student:', error);
        showError('Failed to add student');
    } finally {
        showLoading(false);
    }
}

// Render students list
function renderStudents(students) {
    studentsList.innerHTML = '';
    
    if (students.length === 0) {
        studentsList.innerHTML = '<p class="no-students">No students found matching your criteria.</p>';
        return;
    }
    
    students.forEach(student => {
        const studentCard = createStudentCard(student);
        studentsList.appendChild(studentCard);
    });
}

// Create individual student card
function createStudentCard(student) {
    const card = document.createElement('div');
    card.className = `student-card ${getClusterClass(student.cluster)}`;
    card.onclick = () => showStudentDetails(student.id);
    
    const avgScore = calculateAverageScore(student);
    const clusterName = getClusterName(student.cluster);
    
    card.innerHTML = `
        <button class="view-details" onclick="event.stopPropagation(); showStudentDetails(${student.id})">
            <i class="fas fa-eye"></i> View Details
        </button>
        <div class="student-header">
            <div class="student-name">${student.name}</div>
            <div class="cluster-badge ${getClusterClass(student.cluster)}">${clusterName}</div>
        </div>
        <div class="scores-grid-small">
            <div class="score-item">
                <div class="score-label">Math</div>
                <div class="score-value ${getScoreClass(student.math)}">${student.math}</div>
            </div>
            <div class="score-item">
                <div class="score-label">Science</div>
                <div class="score-value ${getScoreClass(student.science)}">${student.science}</div>
            </div>
            <div class="score-item">
                <div class="score-label">English</div>
                <div class="score-value ${getScoreClass(student.english)}">${student.english}</div>
            </div>
            <div class="score-item">
                <div class="score-label">History</div>
                <div class="score-value ${getScoreClass(student.history)}">${student.history}</div>
            </div>
        </div>
        <div class="recommendations-preview">
            <strong>Top Recommendation:</strong> ${student.recommendations[0]?.message || 'No recommendations available'}
        </div>
    `;
    
    return card;
}

// Render cluster statistics
function renderClusterStats(stats) {
    clusterStatsDiv.innerHTML = '';
    
    const clusterNames = ['High Performers', 'Average Performers', 'Low Performers'];
    const clusterClasses = ['high-performers', 'average-performers', 'low-performers'];
    
    Object.keys(stats).forEach((clusterId, index) => {
        const cluster = stats[clusterId];
        const clusterDiv = document.createElement('div');
        clusterDiv.className = `cluster-item ${clusterClasses[index]}`;
        
        clusterDiv.innerHTML = `
            <div class="cluster-title">
                <i class="fas fa-users"></i>
                ${clusterNames[index]} (${cluster.count} students)
            </div>
            <div class="cluster-stats-grid">
                <div class="stat-item">
                    <span>Math:</span>
                    <span>${cluster.math.toFixed(1)}</span>
                </div>
                <div class="stat-item">
                    <span>Science:</span>
                    <span>${cluster.science.toFixed(1)}</span>
                </div>
                <div class="stat-item">
                    <span>English:</span>
                    <span>${cluster.english.toFixed(1)}</span>
                </div>
                <div class="stat-item">
                    <span>History:</span>
                    <span>${cluster.history.toFixed(1)}</span>
                </div>
                <div class="stat-item">
                    <span><strong>Average:</strong></span>
                    <span><strong>${cluster.avg_score.toFixed(1)}</strong></span>
                </div>
            </div>
        `;
        
        clusterStatsDiv.appendChild(clusterDiv);
    });
}

// Show student details in modal
async function showStudentDetails(studentId) {
    showLoading(true);
    try {
        const response = await fetch(`/api/student/${studentId}`);
        const data = await response.json();
        
        if (data.error) {
            showError(data.error);
            return;
        }
        
        const student = data.student;
        const avgScore = calculateAverageScore(student);
        
        modalContent.innerHTML = `
            <h2><i class="fas fa-user"></i> ${student.name}</h2>
            <div class="student-summary">
                <div class="summary-item">
                    <strong>Cluster:</strong> ${getClusterName(student.cluster)}
                </div>
                <div class="summary-item">
                    <strong>Average Score:</strong> ${avgScore.toFixed(1)}
                </div>
            </div>
            
            <h3><i class="fas fa-chart-bar"></i> Subject Scores</h3>
            <div class="scores-grid">
                <div class="score-item">
                    <div class="score-label">Mathematics</div>
                    <div class="score-value ${getScoreClass(student.math)}">${student.math}</div>
                </div>
                <div class="score-item">
                    <div class="score-label">Science</div>
                    <div class="score-value ${getScoreClass(student.science)}">${student.science}</div>
                </div>
                <div class="score-item">
                    <div class="score-label">English</div>
                    <div class="score-value ${getScoreClass(student.english)}">${student.english}</div>
                </div>
                <div class="score-item">
                    <div class="score-label">History</div>
                    <div class="score-value ${getScoreClass(student.history)}">${student.history}</div>
                </div>
            </div>
            
            <h3><i class="fas fa-lightbulb"></i> AI Recommendations</h3>
            <div class="recommendations-list">
                ${student.recommendations.map(rec => `
                    <div class="recommendation-item ${rec.type} priority-${rec.priority}">
                        <div class="recommendation-type">${rec.type}</div>
                        <div class="recommendation-subject">${rec.subject}</div>
                        <div class="recommendation-message">${rec.message}</div>
                    </div>
                `).join('')}
            </div>
        `;
        
        studentModal.style.display = 'block';
        
    } catch (error) {
        console.error('Error loading student details:', error);
        showError('Failed to load student details');
    } finally {
        showLoading(false);
    }
}

// Filter students based on search and cluster filter
function filterStudents() {
    const searchTerm = searchInput.value.toLowerCase();
    const selectedCluster = clusterFilter.value;
    
    let filteredStudents = allStudents.filter(student => {
        const matchesSearch = student.name.toLowerCase().includes(searchTerm);
        const matchesCluster = selectedCluster === '' || student.cluster.toString() === selectedCluster;
        return matchesSearch && matchesCluster;
    });
    
    renderStudents(filteredStudents);
}

// Close modal
function closeModal() {
    studentModal.style.display = 'none';
}

// Utility functions
function calculateAverageScore(student) {
    return (student.math + student.science + student.english + student.history) / 4;
}

function getScoreClass(score) {
    if (score >= 80) return 'excellent';
    if (score >= 60) return 'good';
    return 'poor';
}

function getClusterClass(cluster) {
    const classes = ['high-performers', 'average-performers', 'low-performers'];
    return classes[cluster] || '';
}

function getClusterName(cluster) {
    const names = ['High Performers', 'Average Performers', 'Low Performers'];
    return names[cluster] || 'Unknown';
}

function showLoading(show) {
    loadingSpinner.style.display = show ? 'flex' : 'none';
}

function showError(message) {
    // Simple error notification - you could enhance this with a proper notification system
    alert('Error: ' + message);
}

function showSuccess(message) {
    // Simple success notification - you could enhance this with a proper notification system
    alert('Success: ' + message);
}

// Add some CSS for the modal content styling
const additionalStyles = `
    .student-summary {
        background: #f7fafc;
        padding: 15px;
        border-radius: 8px;
        margin: 20px 0;
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 15px;
    }
    
    .summary-item {
        font-size: 1.1rem;
    }
    
    .no-students {
        text-align: center;
        color: #4a5568;
        font-style: italic;
        padding: 40px;
    }
`;

// Inject additional styles
const styleSheet = document.createElement('style');
styleSheet.textContent = additionalStyles;
document.head.appendChild(styleSheet);
