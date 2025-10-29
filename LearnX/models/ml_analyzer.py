"""
Student Performance Analyzer - ML Models Module
Handles all machine learning operations including clustering and analysis
"""

import pandas as pd
import numpy as np
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler
from config.settings import ML_CONFIG, CLUSTER_LABELS, SUBJECTS, SCORE_THRESHOLDS


class StudentAnalyzer:
    """Main class for student performance analysis using ML"""
    
    def __init__(self):
        self.scaler = StandardScaler()
        self.kmeans = None
        self.cluster_stats = {}
        
    def prepare_data(self, students_data):
        """Prepare student data for ML analysis"""
        df = pd.DataFrame(students_data)
        features = list(SUBJECTS.keys())
        X = df[features].values
        return df, X, features
    
    def perform_clustering(self, students_data):
        """Perform KMeans clustering on student performance data"""
        df, X, features = self.prepare_data(students_data)
        
        # Standardize features
        X_scaled = self.scaler.fit_transform(X)
        
        # Perform clustering
        self.kmeans = KMeans(
            n_clusters=ML_CONFIG['n_clusters'],
            random_state=ML_CONFIG['random_state'],
            max_iter=ML_CONFIG['max_iter'],
            n_init=ML_CONFIG['n_init']
        )
        
        cluster_labels = self.kmeans.fit_predict(X_scaled)
        
        # Calculate cluster statistics
        self.cluster_stats = self._calculate_cluster_stats(df, cluster_labels, features)
        
        # Add cluster information to student data
        for i, student in enumerate(students_data):
            student['cluster'] = int(cluster_labels[i])
            student['cluster_name'] = CLUSTER_LABELS[cluster_labels[i]]
            student['avg_score'] = np.mean([student[subject] for subject in SUBJECTS.keys()])
        
        return students_data, self.cluster_stats
    
    def _calculate_cluster_stats(self, df, cluster_labels, features):
        """Calculate statistics for each cluster"""
        cluster_stats = {}
        
        for i in range(ML_CONFIG['n_clusters']):
            cluster_data = df[cluster_labels == i]
            cluster_stats[i] = {
                'name': CLUSTER_LABELS[i],
                'count': len(cluster_data),
                'avg_score': cluster_data[features].mean().mean(),
                **{subject: cluster_data[subject].mean() for subject in features}
            }
        
        return cluster_stats
    
    def predict_cluster(self, student_data):
        """Predict cluster for a new student"""
        if self.kmeans is None:
            raise ValueError("Model not trained yet")
        
        features = list(SUBJECTS.keys())
        X = np.array([[student_data[subject] for subject in features]])
        X_scaled = self.scaler.transform(X)
        
        cluster_label = self.kmeans.predict(X_scaled)[0]
        return int(cluster_label), CLUSTER_LABELS[cluster_label]


class PerformanceCalculator:
    """Utility class for performance calculations"""
    
    @staticmethod
    def calculate_average_score(student_data):
        """Calculate average score for a student"""
        scores = [student_data[subject] for subject in SUBJECTS.keys()]
        return np.mean(scores)
    
    @staticmethod
    def get_performance_level(score):
        """Determine performance level based on score"""
        if score >= SCORE_THRESHOLDS['excellent']:
            return 'excellent'
        elif score >= SCORE_THRESHOLDS['good']:
            return 'good'
        else:
            return 'poor'
    
    @staticmethod
    def get_subject_performance(student_data, cluster_stats, cluster_label):
        """Analyze subject performance relative to cluster"""
        subject_analysis = {}
        
        for subject in SUBJECTS.keys():
            student_score = student_data[subject]
            cluster_avg = cluster_stats[cluster_label][subject]
            difference = student_score - cluster_avg
            
            subject_analysis[subject] = {
                'score': student_score,
                'cluster_avg': cluster_avg,
                'difference': difference,
                'performance': 'above' if difference > 5 else 'below' if difference < -5 else 'average'
            }
        
        return subject_analysis
