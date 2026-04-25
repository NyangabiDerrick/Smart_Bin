# 🗑️ Auto Dustbin — Arduino + Python

An automatic dustbin that opens its lid when motion is detected using a PIR sensor and a servo motor, controlled via Python over serial communication with an Arduino Uno.

---

## 📋 Table of Contents

- [Features](#features)
- [Hardware Requirements](#hardware-requirements)
- [Wiring Diagram](#wiring-diagram)
- [Software Requirements](#software-requirements)
- [Installation](#installation)
- [Usage](#usage)
- [Project Structure](#project-structure)
- [System Design](#system-design)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [License](#license)

---

## ✨ Features

- Automatic lid opening on motion detection
- Configurable lid-open duration
- Serial communication between Python and Arduino
- Logging to console and file
- Graceful shutdown (lid closes on Ctrl+C)
- Reconnect handling for serial drops

---

## 🔧 Hardware Requirements

| Component         | Quantity | Notes                     |
|-------------------|----------|---------------------------|
| Arduino Uno       | 1        | Any compatible board works |
| PIR Motion Sensor | 1        | HC-SR501 recommended       |
| Servo Motor       | 1        | SG90 (5V, 180°)           |
| Jumper Cables     | ~10      | Male-to-male & male-to-female |
| USB Cable         | 1        | Type-A to Type-B (Arduino) |
| Laptop / PC       | 1        | Runs Python controller     |

---

## 🔌 Wiring Diagram

```
Arduino Uno
│
├── Pin 7  ────────→  PIR Sensor (OUT)
├── Pin 9  ────────→  Servo Motor (Signal/Yellow)
├── 5V     ─┬──────→  PIR Sensor (VCC)
│           └──────→  Servo Motor (VCC/Red)
└── GND    ─┬──────→  PIR Sensor (GND)
            └──────→  Servo Motor (GND/Brown)
```

See [`docs/wiring_diagram.md`](docs/wiring_diagram.md) for a detailed visual layout.

---

## 💻 Software Requirements

- Python 3.10+
- Arduino IDE (to upload the `.ino` sketch)
- `pyserial` library

---

## 🚀 Installation

### 1. Clone the repository

```bash
git clone https://github.com/yourusername/auto-dustbin.git
cd auto-dustbin
```

### 2. Install Python dependencies

```bash
pip install -r requirements.txt
```

### 3. Upload Arduino sketch

1. Open `src/auto_dustbin.ino` in the Arduino IDE.
2. Select **Board** → Arduino Uno.
3. Select the correct **Port** (e.g. `COM3` on Windows, `/dev/ttyUSB0` on Linux).
4. Click **Upload**.

### 4. Find your serial port

- **Windows:** Device Manager → Ports (COM & LPT)
- **Linux/Mac:** `ls /dev/tty*` (look for `ttyUSB0` or `ttyACM0`)

---

## ▶️ Usage

```bash
python src/dustbin_controller.py --port COM3 --baud 9600
```

> Replace `COM3` with your actual port. On Linux/Mac use `/dev/ttyUSB0`.

**Stop the program:** Press `Ctrl+C` — the lid will close automatically before exiting.

### Run Tests

```bash
python -m pytest src/test_dustbin.py -v
```

---

## 📁 Project Structure

```
auto-dustbin/
├── src/
│   ├── auto_dustbin.ino        # Arduino sketch (C++)
│   ├── dustbin_controller.py   # Python serial controller
│   └── test_dustbin.py         # Unit tests
├── docs/
│   ├── system_design.md        # Architecture & design overview
│   ├── wiring_diagram.md       # Detailed wiring guide
│   └── troubleshooting.md      # Common issues & fixes
├── diagrams/
│   ├── system_flow.md          # Mermaid flowchart (system flow)
│   ├── wiring_schematic.md     # Mermaid wiring schematic
│   └── component_diagram.md    # Component interaction diagram
├── requirements.txt
├── .gitignore
├── LICENSE
└── README.md
```

---

## 🏗️ System Design

See [`docs/system_design.md`](docs/system_design.md) for full architecture, data flow, and component interaction diagrams.

**High-level flow:**

```
[PIR Sensor] → detects motion → [Arduino Uno]
                                     │
                              Serial (USB)
                                     │
                             [Python Script]
                                     │
                              Serial (USB)
                                     │
                              [Arduino Uno] → [Servo Motor] → Lid Opens/Closes
```

---

## 🛠 Troubleshooting

See [`docs/troubleshooting.md`](docs/troubleshooting.md) for common issues.

Quick fixes:
- **Port not found:** Check USB connection and update `--port` argument.
- **Servo not moving:** Check 5V/GND wiring on the servo.
- **PIR always triggered:** Allow 30–60 seconds warm-up time after powering on.
- **Permission denied (Linux):** Run `sudo chmod 666 /dev/ttyUSB0`.

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit your changes: `git commit -m "Add my feature"`
4. Push to the branch: `git push origin feature/my-feature`
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License — see [LICENSE](LICENSE) for details.
