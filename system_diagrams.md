# System Flow Diagram

The following diagrams are written in [Mermaid](https://mermaid.js.org/) and can be rendered on GitHub, in VS Code, or at [mermaid.live](https://mermaid.live).

---

## 1. System Flow (Flowchart)

```mermaid
flowchart TD
    A([🔌 Power On]) --> B[Arduino Boots\nauto_dustbin.ino]
    B --> C[Servo → Closed Position\n0 degrees]
    C --> D[PIR Warm-up\n30-60 seconds]
    D --> E[Python Script Starts\ndustbin_controller.py]
    E --> F[Connect to Arduino\nvia Serial USB]
    F --> G{Serial Port\nAvailable?}
    G -- No --> H[Wait 3 sec\nRetry]
    H --> F
    G -- Yes --> I[🟢 System Ready\nPolling Loop Begins]

    I --> J[Read Serial from Arduino]
    J --> K{Message Received?}
    K -- MOTION_DETECTED --> L{Lid Already\nOpen?}
    L -- No --> M[Send OPEN_LID\nto Arduino]
    M --> N[Servo → 90°\nLid Opens]
    N --> O[Reset Timer]
    L -- Yes --> O
    O --> P[Wait 100ms]
    P --> Q{Timer Expired?\nNo motion for N sec}
    Q -- No --> J
    Q -- Yes --> R[Send CLOSE_LID\nto Arduino]
    R --> S[Servo → 0°\nLid Closes]
    S --> J

    K -- NO_MOTION --> P
    K -- None --> P

    I --> T([Ctrl+C Pressed])
    T --> U[Send CLOSE_LID]
    U --> V[Close Serial Port]
    V --> W([🔴 System Shutdown])
```

---

## 2. State Machine Diagram

```mermaid
stateDiagram-v2
    [*] --> IDLE : System Start

    IDLE --> LID_OPEN : MOTION_DETECTED\nSend OPEN_LID

    LID_OPEN --> LID_OPEN : MOTION_DETECTED\nReset Timer

    LID_OPEN --> IDLE : Timer Expires\n(No motion for N sec)\nSend CLOSE_LID

    IDLE --> [*] : Shutdown\nSend CLOSE_LID
    LID_OPEN --> [*] : Shutdown\nSend CLOSE_LID
```

---

## 3. Sequence Diagram (Communication)

```mermaid
sequenceDiagram
    participant PIR as PIR Sensor
    participant ARD as Arduino Uno
    participant PY as Python Script
    participant SRV as Servo Motor

    Note over ARD,PY: System boots, serial established

    PIR->>ARD: HIGH signal (motion)
    ARD->>PY: "MOTION_DETECTED"
    PY->>ARD: "OPEN_LID"
    ARD->>SRV: Rotate to 90°
    ARD->>PY: "LID_OPENED"

    loop Every 100ms while motion continues
        PIR->>ARD: HIGH signal
        ARD->>PY: "MOTION_DETECTED"
        Note over PY: Reset timer
    end

    PIR->>ARD: LOW signal (no motion)
    ARD->>PY: "NO_MOTION"
    Note over PY: Start countdown timer

    Note over PY: Timer expires (N seconds)
    PY->>ARD: "CLOSE_LID"
    ARD->>SRV: Rotate to 0°
    ARD->>PY: "LID_CLOSED"
```

---

## 4. Component Interaction Diagram

```mermaid
graph LR
    subgraph Hardware
        PIR[PIR Sensor\nHC-SR501]
        ARD[Arduino Uno]
        SRV[Servo Motor\nSG90]
        PIR -->|Digital Signal Pin 7| ARD
        ARD -->|PWM Signal Pin 9| SRV
    end

    subgraph Software
        PY[Python Controller\ndustbin_controller.py]
        LOG[Log File\ndustbin.log]
        PY --> LOG
    end

    ARD <-->|USB Serial\n9600 baud| PY

    subgraph Power
        USB[USB from Laptop]
        USB -->|5V + GND| ARD
        ARD -->|5V + GND| PIR
        ARD -->|5V + GND| SRV
    end
```
