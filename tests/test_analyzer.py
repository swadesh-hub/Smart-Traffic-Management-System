"""
Test Traffic Analyzer
Run this to test traffic density calculations and lane assignment logic
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from src.traffic_analyzer import TrafficAnalyzer
import numpy as np

def test_analyzer_initialization():
    """Test if TrafficAnalyzer initializes with correct lane defaults"""
    analyzer = TrafficAnalyzer(num_lanes=4, history_size=20)
    assert analyzer.num_lanes == 4
    assert len(analyzer.lane_history) == 4
    assert analyzer.stats['total_vehicles'] == 0
    print("[OK] Analyzer initialization test passed")

def test_lane_assignment():
    """Test if vehicles are correctly mapped to quadrants/lanes"""
    analyzer = TrafficAnalyzer(num_lanes=4)
    frame_shape = (100, 100) # (height, width)
    
    # 4 detections in different quadrants
    detections = [
        {'center': (10, 10), 'is_emergency': False},  # Top-left -> Lane 0
        {'center': (90, 10), 'is_emergency': False},  # Top-right -> Lane 1
        {'center': (10, 90), 'is_emergency': False},  # Bottom-left -> Lane 2
        {'center': (90, 90), 'is_emergency': True},   # Bottom-right -> Lane 3
    ]
    
    lane_detections = analyzer.assign_to_lane(detections, frame_shape)
    
    assert len(lane_detections[0]) == 1
    assert len(lane_detections[1]) == 1
    assert len(lane_detections[2]) == 1
    assert len(lane_detections[3]) == 1
    assert lane_detections[3][0]['is_emergency'] is True
    print("[OK] Lane assignment test passed")

def test_density_calculations():
    """Test current density, average density, max, and trend calculations"""
    analyzer = TrafficAnalyzer(num_lanes=2, history_size=5)
    frame_shape = (100, 100)
    
    # Push different numbers of vehicles
    for i in range(1, 6):
        # Create a list of 'i' vehicles for lane 0
        detections = [{'center': (10, 10), 'is_emergency': False} for _ in range(i)]
        analyzer.update(detections, frame_shape)
        
    density = analyzer.calculate_density(0)
    assert density['current'] == 5.0
    assert density['average'] == 3.0  # Mean of [1, 2, 3, 4, 5] is 3
    assert density['max'] == 5.0
    assert density['trend'] in ['increasing', 'stable', 'decreasing']
    print("[OK] Density calculation test passed")

def test_congestion_level():
    """Test thresholding for low/medium/high congestion levels"""
    analyzer = TrafficAnalyzer(num_lanes=4)
    frame_shape = (100, 100)
    
    # Low congestion (3 vehicles)
    detections_low = [{'center': (10, 10), 'is_emergency': False} for _ in range(3)]
    analyzer.update(detections_low, frame_shape)
    assert analyzer.get_congestion_level(0) == 'low'
    
    # High congestion (35 vehicles)
    detections_high = [{'center': (10, 10), 'is_emergency': False} for _ in range(35)]
    analyzer.update(detections_high, frame_shape)
    assert analyzer.get_congestion_level(0) == 'high'
    print("[OK] Congestion level threshold test passed")

if __name__ == "__main__":
    print("\nRunning Traffic Analyzer Tests...")
    print("="*50)
    try:
        test_analyzer_initialization()
        test_lane_assignment()
        test_density_calculations()
        test_congestion_level()
        print("="*50)
        print("All Traffic Analyzer tests passed! [OK]\n")
    except Exception as e:
        print(f"\n[FAIL] Test failed: {e}\n")
        raise
