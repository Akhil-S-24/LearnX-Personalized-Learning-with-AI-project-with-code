"""
Student Performance Analyzer - Data Models
Defines data structures and sample data for the application
"""

from config.settings import SUBJECTS


class Student:
    """Student data model"""
    
    def __init__(self, student_id, name, scores):
        self.id = student_id
        self.name = name
        self.scores = scores
        self.cluster = None
        self.cluster_name = None
        self.avg_score = None
        self.recommendations = []
    
    def to_dict(self):
        """Convert student to dictionary"""
        return {
            'id': self.id,
            'name': self.name,
            **self.scores,
            'cluster': self.cluster,
            'cluster_name': self.cluster_name,
            'avg_score': self.avg_score,
            'recommendations': self.recommendations
        }
    
    @classmethod
    def from_dict(cls, data):
        """Create student from dictionary"""
        scores = {subject: data[subject] for subject in SUBJECTS.keys()}
        student = cls(data['id'], data['name'], scores)
        student.cluster = data.get('cluster')
        student.cluster_name = data.get('cluster_name')
        student.avg_score = data.get('avg_score')
        student.recommendations = data.get('recommendations', [])
        return student


class SampleData:
    """Sample student data for demonstration"""
    
    @staticmethod
    def get_sample_students():
        """Return sample student data"""
        return [
            {"id": 1, "name": "Alice Johnson", "math": 85, "science": 92, "english": 78, "history": 88},
            {"id": 2, "name": "Bob Smith", "math": 45, "science": 52, "english": 38, "history": 48},
            {"id": 3, "name": "Carol Davis", "math": 95, "science": 98, "english": 92, "history": 96},
            {"id": 4, "name": "David Wilson", "math": 65, "science": 68, "english": 72, "history": 70},
            {"id": 5, "name": "Emma Brown", "math": 75, "science": 82, "english": 85, "history": 78},
            {"id": 6, "name": "Frank Miller", "math": 35, "science": 42, "english": 45, "history": 38},
            {"id": 7, "name": "Grace Lee", "math": 88, "science": 85, "english": 90, "history": 87},
            {"id": 8, "name": "Henry Taylor", "math": 55, "science": 58, "english": 62, "history": 60},
            {"id": 9, "name": "Ivy Chen", "math": 92, "science": 95, "english": 88, "history": 94},
            {"id": 10, "name": "Jack Anderson", "math": 42, "science": 48, "english": 52, "history": 45},
            {"id": 11, "name": "Kate Martinez", "math": 78, "science": 75, "english": 82, "history": 80},
            {"id": 12, "name": "Liam Thompson", "math": 68, "science": 72, "english": 75, "history": 70},
            {"id": 13, "name": "Maya Rodriguez", "math": 96, "science": 94, "english": 95, "history": 97},
            {"id": 14, "name": "Noah Garcia", "math": 38, "science": 35, "english": 42, "history": 40},
            {"id": 15, "name": "Olivia White", "math": 82, "science": 85, "english": 88, "history": 84}
        ]


class DataValidator:
    """Data validation utilities"""
    
    @staticmethod
    def validate_student_data(data):
        """Validate student data before processing"""
        required_fields = ['name'] + list(SUBJECTS.keys())
        
        # Check required fields
        for field in required_fields:
            if field not in data:
                raise ValueError(f"Missing required field: {field}")
        
        # Validate scores
        for subject in SUBJECTS.keys():
            score = data[subject]
            if not isinstance(score, (int, float)) or score < 0 or score > 100:
                raise ValueError(f"Invalid score for {subject}: {score}. Must be between 0-100")
        
        # Validate name
        if not data['name'].strip():
            raise ValueError("Student name cannot be empty")
        
        return True
    
    @staticmethod
    def sanitize_student_data(data):
        """Sanitize and normalize student data"""
        sanitized = {}
        
        # Sanitize name
        sanitized['name'] = data['name'].strip().title()
        
        # Sanitize scores
        for subject in SUBJECTS.keys():
            sanitized[subject] = int(float(data[subject]))
        
        return sanitized
