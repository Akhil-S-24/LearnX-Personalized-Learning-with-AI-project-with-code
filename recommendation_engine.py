"""
Student Performance Analyzer - Recommendation Engine
Handles AI-powered personalized recommendations for students
"""

from config.settings import SUBJECTS, PRIORITY_LEVELS


class RecommendationEngine:
    """AI-powered recommendation system for student performance"""
    
    def __init__(self):
        self.recommendation_templates = self._load_recommendation_templates()
    
    def generate_recommendations(self, student_data, cluster_label, cluster_stats, subject_analysis):
        """Generate comprehensive AI recommendations for a student"""
        recommendations = []
        
        # Subject-specific recommendations
        recommendations.extend(self._generate_subject_recommendations(student_data, cluster_stats, cluster_label, subject_analysis))
        
        # Overall performance recommendations
        recommendations.extend(self._generate_overall_recommendations(student_data, cluster_label))
        
        # Study strategy recommendations
        recommendations.extend(self._generate_strategy_recommendations(cluster_label))
        
        # Learning path recommendations
        recommendations.extend(self._generate_learning_path_recommendations(student_data, cluster_label))
        
        return recommendations
    
    def _generate_subject_recommendations(self, student_data, cluster_stats, cluster_label, subject_analysis):
        """Generate subject-specific recommendations"""
        recommendations = []
        
        for subject, analysis in subject_analysis.items():
            if analysis['performance'] == 'below':
                recommendations.append({
                    'type': 'improvement',
                    'subject': SUBJECTS[subject],
                    'message': f"Focus on {SUBJECTS[subject]} - your score ({analysis['score']}) is below cluster average ({analysis['cluster_avg']:.1f})",
                    'priority': PRIORITY_LEVELS['high'],
                    'action': f"Consider additional practice in {SUBJECTS[subject]} or seek tutoring support"
                })
            elif analysis['performance'] == 'above':
                recommendations.append({
                    'type': 'advancement',
                    'subject': SUBJECTS[subject],
                    'message': f"Consider advanced {SUBJECTS[subject]} - you're excelling with {analysis['score']} vs cluster average {analysis['cluster_avg']:.1f}",
                    'priority': PRIORITY_LEVELS['medium'],
                    'action': f"Explore advanced topics in {SUBJECTS[subject]} or consider mentoring others"
                })
        
        return recommendations
    
    def _generate_overall_recommendations(self, student_data, cluster_label):
        """Generate overall performance recommendations"""
        recommendations = []
        avg_score = student_data['avg_score']
        
        if avg_score >= 90:
            recommendations.append({
                'type': 'challenge',
                'subject': 'Overall Performance',
                'message': "Outstanding performance! You're ready for advanced challenges and leadership opportunities",
                'priority': PRIORITY_LEVELS['high'],
                'action': 'Consider advanced courses, research projects, or peer mentoring'
            })
        elif avg_score >= 80:
            recommendations.append({
                'type': 'maintain',
                'subject': 'Overall Performance',
                'message': "Strong performance! Focus on maintaining consistency and exploring advanced topics",
                'priority': PRIORITY_LEVELS['medium'],
                'action': 'Continue current study habits and gradually increase challenge level'
            })
        elif avg_score >= 60:
            recommendations.append({
                'type': 'improve',
                'subject': 'Overall Performance',
                'message': "Good foundation! Focus on strengthening weaker subjects and regular practice",
                'priority': PRIORITY_LEVELS['high'],
                'action': 'Create a structured study plan focusing on improvement areas'
            })
        else:
            recommendations.append({
                'type': 'support',
                'subject': 'Overall Performance',
                'message': "Consider additional support resources, tutoring, or foundational review",
                'priority': PRIORITY_LEVELS['high'],
                'action': 'Seek additional help, consider tutoring, and focus on foundational concepts'
            })
        
        return recommendations
    
    def _generate_strategy_recommendations(self, cluster_label):
        """Generate study strategy recommendations based on cluster"""
        recommendations = []
        
        if cluster_label == 0:  # High performers
            recommendations.append({
                'type': 'strategy',
                'subject': 'Study Strategy',
                'message': "Consider peer tutoring, advanced projects, or research opportunities to challenge yourself further",
                'priority': PRIORITY_LEVELS['medium'],
                'action': 'Engage in advanced learning activities and help others'
            })
        elif cluster_label == 1:  # Average performers
            recommendations.append({
                'type': 'strategy',
                'subject': 'Study Strategy',
                'message': "Focus on consistent daily practice and identify specific weak areas for targeted improvement",
                'priority': PRIORITY_LEVELS['high'],
                'action': 'Create a daily study routine and focus on weak areas'
            })
        else:  # Low performers
            recommendations.append({
                'type': 'strategy',
                'subject': 'Study Strategy',
                'message': "Consider breaking down complex topics into smaller, manageable parts and seek additional help",
                'priority': PRIORITY_LEVELS['high'],
                'action': 'Use step-by-step learning approach and seek support'
            })
        
        return recommendations
    
    def _generate_learning_path_recommendations(self, student_data, cluster_label):
        """Generate learning path recommendations"""
        recommendations = []
        
        # Identify strongest and weakest subjects
        subject_scores = {subject: student_data[subject] for subject in SUBJECTS.keys()}
        strongest_subject = max(subject_scores, key=subject_scores.get)
        weakest_subject = min(subject_scores, key=subject_scores.get)
        
        recommendations.append({
            'type': 'learning_path',
            'subject': 'Learning Path',
            'message': f"Use your strength in {SUBJECTS[strongest_subject]} to build confidence and apply similar strategies to {SUBJECTS[weakest_subject]}",
            'priority': PRIORITY_LEVELS['medium'],
            'action': f'Apply successful {SUBJECTS[strongest_subject]} study methods to {SUBJECTS[weakest_subject]}'
        })
        
        return recommendations
    
    def _load_recommendation_templates(self):
        """Load recommendation templates for different scenarios"""
        return {
            'improvement': {
                'high': "Critical focus needed",
                'medium': "Room for improvement",
                'low': "Minor improvement possible"
            },
            'advancement': {
                'high': "Ready for advanced challenges",
                'medium': "Consider advanced topics",
                'low': "Potential for advancement"
            },
            'strategy': {
                'high': "Immediate action required",
                'medium': "Consider implementing",
                'low': "Optional enhancement"
            }
        }
    
    def get_recommendation_summary(self, recommendations):
        """Generate a summary of recommendations"""
        high_priority = [r for r in recommendations if r['priority'] == 'high']
        medium_priority = [r for r in recommendations if r['priority'] == 'medium']
        
        summary = {
            'total_recommendations': len(recommendations),
            'high_priority_count': len(high_priority),
            'medium_priority_count': len(medium_priority),
            'top_recommendation': recommendations[0] if recommendations else None,
            'focus_areas': list(set([r['subject'] for r in high_priority]))
        }
        
        return summary
