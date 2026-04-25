"""
Auto Dustbin Controller
========================
Controls an automatic dustbin using a PIR motion sensor and servo motor
via Arduino Uno over serial communication.

Hardware:
    - Arduino Uno
    - PIR Motion Sensor (HC-SR501)
    - Servo Motor (SG90)
    - Jumper Cables

Author: NYANGABI DERRICK MBURU
Date: 2026
"""

import serial
import time
import sys
import logging

# --- Logging Setup ---
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    handlers=[
        logging.FileHandler("dustbin.log"),
        logging.StreamHandler(sys.stdout)
    ]
)
logger = logging.getLogger(__name__)


# --- Configuration ---
SERIAL_PORT = "COM3"         # Change to your port (e.g. /dev/ttyUSB0 on Linux/Mac)
BAUD_RATE = 9600
LID_OPEN_DURATION = 5        # Seconds to keep lid open after last motion
RECONNECT_DELAY = 3          # Seconds to wait before retrying serial connection


def connect_to_arduino(port: str, baud: int) -> serial.Serial:
    """Establish serial connection to Arduino."""
    while True:
        try:
            ser = serial.Serial(port, baud, timeout=1)
            time.sleep(2)  # Allow Arduino to reset
            logger.info(f"Connected to Arduino on {port} at {baud} baud.")
            return ser
        except serial.SerialException as e:
            logger.warning(f"Connection failed: {e}. Retrying in {RECONNECT_DELAY}s...")
            time.sleep(RECONNECT_DELAY)


def send_command(ser: serial.Serial, command: str) -> None:
    """Send a command string to Arduino over serial."""
    ser.write((command + "\n").encode("utf-8"))
    logger.debug(f"Sent command: {command}")


def read_sensor(ser: serial.Serial) -> str | None:
    """Read a line from Arduino (motion sensor state)."""
    if ser.in_waiting > 0:
        line = ser.readline().decode("utf-8").strip()
        return line
    return None


def run(port: str = SERIAL_PORT, baud: int = BAUD_RATE) -> None:
    """Main control loop for the auto dustbin."""
    ser = connect_to_arduino(port, baud)
    lid_open = False
    last_motion_time = 0

    logger.info("Auto Dustbin Controller started. Monitoring for motion...")

    try:
        while True:
            data = read_sensor(ser)

            if data == "MOTION_DETECTED":
                logger.info("Motion detected — opening lid.")
                if not lid_open:
                    send_command(ser, "OPEN_LID")
                    lid_open = True
                last_motion_time = time.time()

            elif data == "NO_MOTION":
                logger.debug("No motion signal received.")

            # Close lid after LID_OPEN_DURATION seconds of no motion
            if lid_open and (time.time() - last_motion_time >= LID_OPEN_DURATION):
                logger.info("No motion detected — closing lid.")
                send_command(ser, "CLOSE_LID")
                lid_open = False

            time.sleep(0.1)  # Polling interval

    except KeyboardInterrupt:
        logger.info("Shutting down. Closing lid and disconnecting...")
        send_command(ser, "CLOSE_LID")
        time.sleep(1)
        ser.close()
        logger.info("Serial connection closed. Goodbye!")

    except serial.SerialException as e:
        logger.error(f"Serial error: {e}")
        ser.close()
        sys.exit(1)


if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser(description="Auto Dustbin Controller")
    parser.add_argument("--port", type=str, default=SERIAL_PORT,
                        help="Serial port (default: COM3)")
    parser.add_argument("--baud", type=int, default=BAUD_RATE,
                        help="Baud rate (default: 9600)")
    args = parser.parse_args()

    run(port=args.port, baud=args.baud)
