# Configuration file for the Student Performance Analyzer

# Database configuration
DATABASE_CONFIG = {
    'host': 'localhost',
    'port': 5000,
    'debug': True
}

# ML Model configuration
ML_CONFIG = {
    'n_clusters': 3,
    'random_state': 42,
    'max_iter': 300,
    'n_init': 10
}

# Cluster labels
CLUSTER_LABELS = {
    0: 'High Performers',
    1: 'Average Performers', 
    2: 'Low Performers'
}

# Subject configuration
SUBJECTS = {
    'math': 'Mathematics',
    'science': 'Science',
    'english': 'English',
    'history': 'History'
}

# Score thresholds
SCORE_THRESHOLDS = {
    'excellent': 80,
    'good': 60,
    'poor': 0
}

# Recommendation priorities
PRIORITY_LEVELS = {
    'high': 'high',
    'medium': 'medium',
    'low': 'low'
}
