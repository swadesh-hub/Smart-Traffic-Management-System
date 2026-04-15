"""
Test Signal Controller
Run this to test traffic signal control states and adaptive timing logic
"""

import sys
import os
import time
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from src.signal_controller import SignalController, SignalState

def test_controller_initialization():
    """Test if controller initializes with default red and one active green"""
    controller = SignalController(num_lanes=4)
    assert controller.num_lanes == 4
    assert controller.active_lane == 0
    assert controller.get_signal_state(0) == "GREEN"
    assert controller.get_signal_state(1) == "RED"
    assert controller.get_signal_state(2) == "RED"
    assert controller.get_signal_state(3) == "RED"
    print("[OK] Controller initialization test passed")

def test_calculate_green_time():
    """Test dynamic green time duration assignment under low, medium and high density"""
    controller = SignalController(num_lanes=4)
    
    # Low density
    assert controller.calculate_green_time({'current': 2}) == 10.0
    
    # Medium density (should apply multiplier)
    assert controller.calculate_green_time({'current': 20}) == 15.0  # 10 * 1.5
    
    # High density
    assert controller.calculate_green_time({'current': 35}) == 20.0  # 10 * 2.0
    print("[OK] Calculate green time test passed")

def test_emergency_priority():
    """Test priority override switch when emergency vehicle is detected in inactive lane"""
    controller = SignalController(num_lanes=4)
    assert controller.active_lane == 0
    
    # Emergency in Lane 2
    controller.handle_emergency(2)
    
    # Active lane should enter YELLOW to clear, and emergency mode active
    assert controller.get_signal_state(0) == "YELLOW"
    assert controller.next_lane == 2
    assert controller.emergency_mode is True
    print("[OK] Emergency priority override test passed")

def test_lane_priority_switching():
    """Test prioritizing the lane with higher traffic density and wait times"""
    controller = SignalController(num_lanes=4)
    controller.active_lane = 0
    
    analysis = {
        'has_emergency': False,
        'lanes': {
            0: {'vehicles': 5, 'emergency': 0, 'density': {'current': 5, 'trend': 'stable'}},
            1: {'vehicles': 25, 'emergency': 0, 'density': {'current': 25, 'trend': 'increasing'}},  # Highest density
            2: {'vehicles': 8, 'emergency': 0, 'density': {'current': 8, 'trend': 'stable'}},
            3: {'vehicles': 3, 'emergency': 0, 'density': {'current': 3, 'trend': 'decreasing'}}
        }
    }
    
    controller.switch_to_next_lane(analysis)
    
    # Active lane should switch to Lane 1 (since it has density 25 and increasing trend)
    assert controller.active_lane == 1
    assert controller.get_signal_state(1) == "GREEN"
    print("[OK] Lane switching priority calculation test passed")

if __name__ == "__main__":
    print("\nRunning Signal Controller Tests...")
    print("="*50)
    try:
        test_controller_initialization()
        test_calculate_green_time()
        test_emergency_priority()
        test_lane_priority_switching()
        print("="*50)
        print("All Signal Controller tests passed! [OK]\n")
    except Exception as e:
        print(f"\n[FAIL] Test failed: {e}\n")
        raise
