# System Design — Auto Dustbin

## 1. Overview

The Auto Dustbin is an embedded + desktop system that automatically opens a dustbin lid when a person approaches. It uses:

- A **PIR motion sensor** to detect presence.
- An **Arduino Uno** as the hardware interface (reads sensor, drives servo).
- A **Python script on a laptop** as the controller (business logic, timing, logging).
- A **servo motor** to physically open and close the lid.
- **USB serial** as the communication bridge between laptop and Arduino.

---

## 2. Architecture

```
┌─────────────────────────────────────────────────┐
│                    LAPTOP                        │
│                                                  │
│   ┌────────────────────────────────────────┐    │
│   │         dustbin_controller.py           │    │
│   │                                         │    │
│   │  - Read sensor data from serial         │    │
│   │  - Decide when to open/close lid        │    │
│   │  - Send commands over serial            │    │
│   │  - Log events to dustbin.log            │    │
│   └──────────────┬─────────────────────────┘    │
│                  │  USB Serial (pyserial)         │
└──────────────────┼──────────────────────────────┘
                   │
┌──────────────────┼──────────────────────────────┐
│          ARDUINO UNO                             │
│                  │                               │
│   ┌──────────────┴───────────────────────┐      │
│   │          auto_dustbin.ino             │      │
│   │                                       │      │
│   │  - Read PIR sensor state              │      │
│   │  - Send MOTION_DETECTED / NO_MOTION   │      │
│   │  - Receive OPEN_LID / CLOSE_LID       │      │
│   │  - Drive servo to open/close angle    │      │
│   └───┬──────────────────────┬────────────┘      │
│       │ Pin 7                │ Pin 9              │
└───────┼──────────────────────┼───────────────────┘
        │                      │
  ┌─────┴──────┐        ┌──────┴──────┐
  │ PIR Sensor │        │ Servo Motor  │
  │ (HC-SR501) │        │   (SG90)     │
  └────────────┘        └─────────────┘
```

---

## 3. Component Roles

| Component             | Role                                                    |
|-----------------------|---------------------------------------------------------|
| PIR Sensor (HC-SR501) | Detects infrared radiation changes (motion detection)   |
| Arduino Uno           | Hardware interface — reads sensor, drives servo         |
| Servo Motor (SG90)    | Physically opens and closes the dustbin lid             |
| USB Cable             | Serial communication bridge between Arduino and laptop  |
| Python Script         | Business logic, timing, logging, command dispatch       |
| Laptop                | Runs Python, powers Arduino via USB                     |

---

## 4. Communication Protocol

All communication is plain-text over serial at **9600 baud**.

### Arduino → Python (sensor events)

| Message            | Meaning                          |
|--------------------|----------------------------------|
| `MOTION_DETECTED`  | PIR sensor HIGH — person nearby  |
| `NO_MOTION`        | PIR sensor LOW — area clear      |
| `LID_OPENED`       | Confirmation: servo moved open   |
| `LID_CLOSED`       | Confirmation: servo moved closed |
| `READY`            | Arduino booted and ready         |

### Python → Arduino (commands)

| Command      | Meaning                          |
|--------------|----------------------------------|
| `OPEN_LID`   | Rotate servo to open angle (90°) |
| `CLOSE_LID`  | Rotate servo to close angle (0°) |

---

## 5. State Machine

The Python controller operates as a simple two-state machine:

```
              Motion detected
   ┌──────┐  ─────────────────►  ┌──────────┐
   │      │                      │          │
   │ IDLE │                      │ LID OPEN │
   │      │  ◄─────────────────  │          │
   └──────┘  No motion for N sec └──────────┘
```

**States:**
- **IDLE:** Lid is closed. Polling for motion.
- **LID OPEN:** Lid is open. Timer running. Resets on each new motion event.

**Transitions:**
- `IDLE → LID OPEN:` `MOTION_DETECTED` received → send `OPEN_LID`.
- `LID OPEN → IDLE:` No `MOTION_DETECTED` for `LID_OPEN_DURATION` seconds → send `CLOSE_LID`.

---

## 6. Data Flow Diagram

```
┌─────────────┐        ┌───────────────┐       ┌──────────────┐
│ PIR Sensor  │──HIGH/─►  Arduino Uno  │─Serial►  Python App  │
│             │  LOW   │               │        │              │
└─────────────┘        │ Sends:        │        │ Evaluates:   │
                       │ MOTION_DETECT │        │  - lid state │
                       │ NO_MOTION     │        │  - timer     │
                       └──────▲────────┘        └──────┬───────┘
                              │   Serial                │
                              │  OPEN_LID               │
                              │  CLOSE_LID ◄────────────┘
                              │
                       ┌──────┴────────┐
                       │ Servo Motor   │
                       │ 0° = Closed   │
                       │ 90° = Open    │
                       └───────────────┘
```

---

## 7. Timing Design

| Parameter            | Default | Configurable |
|----------------------|---------|--------------|
| Serial baud rate     | 9600    | Yes          |
| Polling interval     | 100 ms  | In code      |
| Lid open duration    | 5 sec   | Yes          |
| Arduino boot delay   | 2 sec   | In code      |
| PIR warm-up time     | ~30 sec | Hardware     |

---

## 8. Error Handling

| Scenario               | Behavior                                      |
|------------------------|-----------------------------------------------|
| Serial port not found  | Retry every 3 seconds until connected          |
| Serial drops mid-run   | Log error, close port, exit with code 1        |
| Keyboard interrupt     | Send `CLOSE_LID`, close serial, exit cleanly   |
| Arduino not responding | Timeout after 1 second, continue polling       |

---

## 9. Extensibility

Future improvements can include:

- **Distance sensor (HC-SR04):** Replace PIR for more precise proximity detection.
- **LCD display:** Show status messages on an I2C LCD.
- **Wi-Fi (ESP8266/ESP32):** Replace USB serial with wireless communication.
- **Bin-full sensor:** IR or ultrasonic sensor to detect when bin needs emptying.
- **Mobile app:** Send alerts when the bin is full.
- **Battery pack:** Make the system portable/wireless.
