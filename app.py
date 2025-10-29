"""
Student Performance Analyzer - Main Flask Application
Refactored with better structure and separation of concerns
"""

from flask import Flask, render_template, request, jsonify
from models.ml_analyzer import StudentAnalyzer, PerformanceCalculator
from models.recommendation_engine import RecommendationEngine
from models.data_models import SampleData, DataValidator
from config.settings import DATABASE_CONFIG
import json


class StudentPerformanceApp:
    """Main application class"""
    
    def __init__(self):
        self.app = Flask(__name__)
        self.analyzer = StudentAnalyzer()
        self.recommendation_engine = RecommendationEngine()
        self.students_data = SampleData.get_sample_students()
        self.setup_routes()
    
    def setup_routes(self):
        """Setup all application routes"""
        
        @self.app.route('/')
        def index():
            """Main application page"""
            return render_template('index.html')
        
        @self.app.route('/api/students')
        def get_students():
            """Get all students with clustering analysis"""
            try:
                students_with_clusters, cluster_stats = self._analyze_students()
                return jsonify({
                    'success': True,
                    'students': students_with_clusters,
                    'cluster_stats': cluster_stats
                })
            except Exception as e:
                return jsonify({
                    'success': False,
                    'error': str(e)
                }), 500
        
        @self.app.route('/api/add_student', methods=['POST'])
        def add_student():
            """Add a new student and return updated analysis"""
            try:
                # Validate input data
                DataValidator.validate_student_data(request.json)
                sanitized_data = DataValidator.sanitize_student_data(request.json)
                
                # Create new student
                new_student = {
                    'id': len(self.students_data) + 1,
                    **sanitized_data
                }
                
                # Add to data
                self.students_data.append(new_student)
                
                # Perform analysis
                students_with_clusters, cluster_stats = self._analyze_students()
                
                return jsonify({
                    'success': True,
                    'students': students_with_clusters,
                    'cluster_stats': cluster_stats,
                    'new_student': students_with_clusters[-1]
                })
                
            except ValueError as e:
                return jsonify({
                    'success': False,
                    'error': str(e)
                }), 400
            except Exception as e:
                return jsonify({
                    'success': False,
                    'error': 'Internal server error'
                }), 500
        
        @self.app.route('/api/student/<int:student_id>')
        def get_student_details(student_id):
            """Get detailed analysis for a specific student"""
            try:
                students_with_clusters, cluster_stats = self._analyze_students()
                
                student = next((s for s in students_with_clusters if s['id'] == student_id), None)
                if not student:
                    return jsonify({
                        'success': False,
                        'error': 'Student not found'
                    }), 404
                
                return jsonify({
                    'success': True,
                    'student': student,
                    'cluster_stats': cluster_stats
                })
                
            except Exception as e:
                return jsonify({
                    'success': False,
                    'error': str(e)
                }), 500
        
        @self.app.route('/api/clusters')
        def get_cluster_info():
            """Get cluster information and statistics"""
            try:
                _, cluster_stats = self._analyze_students()
                return jsonify({
                    'success': True,
                    'cluster_stats': cluster_stats
                })
            except Exception as e:
                return jsonify({
                    'success': False,
                    'error': str(e)
                }), 500
        
        @self.app.route('/api/health')
        def health_check():
            """Health check endpoint"""
            return jsonify({
                'status': 'healthy',
                'version': '2.0.0',
                'students_count': len(self.students_data)
            })
    
    def _analyze_students(self):
        """Perform complete analysis on all students"""
        # Perform clustering
        students_with_clusters, cluster_stats = self.analyzer.perform_clustering(self.students_data.copy())
        
        # Generate recommendations for each student
        for student in students_with_clusters:
            subject_analysis = PerformanceCalculator.get_subject_performance(
                student, cluster_stats, student['cluster']
            )
            
            recommendations = self.recommendation_engine.generate_recommendations(
                student, student['cluster'], cluster_stats, subject_analysis
            )
            
            student['recommendations'] = recommendations
            student['recommendation_summary'] = self.recommendation_engine.get_recommendation_summary(recommendations)
        
        return students_with_clusters, cluster_stats
    
    def run(self):
        """Run the Flask application"""
        self.app.run(
            debug=DATABASE_CONFIG['debug'],
            host='0.0.0.0',
            port=DATABASE_CONFIG['port']
        )


# Application factory
def create_app():
    """Create and configure the Flask application"""
    app_instance = StudentPerformanceApp()
    return app_instance.app


if __name__ == '__main__':
    app_instance = StudentPerformanceApp()
    app_instance.run()