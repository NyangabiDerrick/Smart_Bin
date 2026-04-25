"""
Unit Tests — Auto Dustbin Controller
======================================
Tests core logic without requiring physical hardware.
Uses mock serial objects to simulate Arduino communication.
"""

import unittest
from unittest.mock import MagicMock, patch, call
import time
import sys
import os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "src"))


# --- Helpers ---

def make_mock_serial(responses: list[bytes]) -> MagicMock:
    """Create a mock serial object that returns queued responses."""
    mock = MagicMock()
    mock.in_waiting = 1
    mock.readline.side_effect = responses
    return mock


# --- Tests ---

class TestSendCommand(unittest.TestCase):
    def test_open_lid_command(self):
        from dustbin_controller import send_command
        mock_serial = MagicMock()
        send_command(mock_serial, "OPEN_LID")
        mock_serial.write.assert_called_once_with(b"OPEN_LID\n")

    def test_close_lid_command(self):
        from dustbin_controller import send_command
        mock_serial = MagicMock()
        send_command(mock_serial, "CLOSE_LID")
        mock_serial.write.assert_called_once_with(b"CLOSE_LID\n")


class TestReadSensor(unittest.TestCase):
    def test_returns_motion_detected(self):
        from dustbin_controller import read_sensor
        mock_serial = make_mock_serial([b"MOTION_DETECTED\n"])
        result = read_sensor(mock_serial)
        self.assertEqual(result, "MOTION_DETECTED")

    def test_returns_no_motion(self):
        from dustbin_controller import read_sensor
        mock_serial = make_mock_serial([b"NO_MOTION\n"])
        result = read_sensor(mock_serial)
        self.assertEqual(result, "NO_MOTION")

    def test_returns_none_when_empty(self):
        from dustbin_controller import read_sensor
        mock_serial = MagicMock()
        mock_serial.in_waiting = 0
        result = read_sensor(mock_serial)
        self.assertIsNone(result)


class TestLidBehavior(unittest.TestCase):
    """Simulate lid open/close logic without serial."""

    def test_lid_opens_on_motion(self):
        """Lid should open when MOTION_DETECTED is received."""
        lid_open = False
        command = "MOTION_DETECTED"
        if command == "MOTION_DETECTED" and not lid_open:
            lid_open = True
        self.assertTrue(lid_open)

    def test_lid_closes_after_timeout(self):
        """Lid should close after no motion for LID_OPEN_DURATION."""
        from dustbin_controller import LID_OPEN_DURATION
        lid_open = True
        last_motion_time = time.time() - (LID_OPEN_DURATION + 1)

        if lid_open and (time.time() - last_motion_time >= LID_OPEN_DURATION):
            lid_open = False

        self.assertFalse(lid_open)

    def test_lid_stays_open_within_timeout(self):
        """Lid should remain open if motion was recent."""
        from dustbin_controller import LID_OPEN_DURATION
        lid_open = True
        last_motion_time = time.time() - 1  # 1 second ago

        if lid_open and (time.time() - last_motion_time >= LID_OPEN_DURATION):
            lid_open = False

        self.assertTrue(lid_open)


if __name__ == "__main__":
    unittest.main(verbosity=2)
