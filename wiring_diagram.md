# Wiring Diagram — Auto Dustbin

## Component Pin Reference

### PIR Motion Sensor (HC-SR501)
```
┌─────────────────────┐
│   PIR HC-SR501      │
│                     │
│  [VCC] [OUT] [GND]  │
└─────────────────────┘
   │       │      │
   5V    Pin 7   GND   (Arduino)
```

| PIR Pin | Arduino Pin | Wire Color (suggested) |
|---------|-------------|------------------------|
| VCC     | 5V          | Red                    |
| OUT     | Digital 7   | Yellow                 |
| GND     | GND         | Black                  |

---

### Servo Motor (SG90)
```
┌────────────────────┐
│   Servo SG90       │
│                    │
│  Red  Brown Yellow │
└────────────────────┘
    │     │      │
   5V   GND   Pin 9   (Arduino)
```

| Servo Wire | Color  | Arduino Pin |
|------------|--------|-------------|
| Power      | Red    | 5V          |
| Ground     | Brown  | GND         |
| Signal     | Yellow | Digital 9   |

---

## Full Wiring Table

| From                  | To                    | Wire Color |
|-----------------------|-----------------------|------------|
| Arduino 5V            | PIR VCC               | Red        |
| Arduino GND           | PIR GND               | Black      |
| Arduino Digital Pin 7 | PIR OUT               | Yellow     |
| Arduino 5V            | Servo VCC (Red)       | Red        |
| Arduino GND           | Servo GND (Brown)     | Black      |
| Arduino Digital Pin 9 | Servo Signal (Yellow) | Yellow     |
| Arduino USB           | Laptop USB            | USB Cable  |

---

## Breadboard Layout (Text)

```
Arduino Uno
─────────────────────────────────
 5V  ──┬──────────────────────────────── PIR VCC
       └──────────────────────────────── Servo VCC (Red)
GND  ──┬──────────────────────────────── PIR GND
       └──────────────────────────────── Servo GND (Brown)
D7   ─────────────────────────────────── PIR OUT (signal)
D9   ─────────────────────────────────── Servo Signal (Yellow)
USB  ─────────────────────────────────── Laptop
─────────────────────────────────
```

---

## Notes

1. **PIR Warm-up:** Allow 30–60 seconds after powering on for the PIR sensor to stabilize. False triggers are normal during this period.
2. **Servo Power:** For the SG90, powering from Arduino's 5V pin is sufficient. For larger servos, use an external 5V power supply.
3. **Jumper Cables:** Use male-to-male jumpers for breadboard connections and male-to-female for sensor/servo headers.
4. **Short Cables:** Keep jumper cables as short as practical to reduce noise on signal lines.
