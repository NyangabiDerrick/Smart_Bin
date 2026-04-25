# Troubleshooting Guide — Auto Dustbin

## Serial / Connection Issues

### ❌ `SerialException: [Errno 2] No such file or directory: 'COM3'`
**Cause:** Wrong serial port specified.  
**Fix:**
- Windows: Open Device Manager → Ports (COM & LPT) and note the COM number.
- Linux: Run `ls /dev/tty*` and look for `ttyUSB0` or `ttyACM0`.
- Update `--port` argument: `python src/dustbin_controller.py --port /dev/ttyUSB0`

---

### ❌ `Permission denied: '/dev/ttyUSB0'` (Linux/Mac)
**Fix:**
```bash
sudo chmod 666 /dev/ttyUSB0
# Or permanently:
sudo usermod -aG dialout $USER
# Then log out and back in
```

---

### ❌ Python connects but Arduino doesn't respond
**Cause:** Sketch not uploaded, or wrong baud rate.  
**Fix:**
1. Confirm sketch is uploaded via Arduino IDE (no errors).
2. Ensure baud rate matches: both Arduino and Python use `9600`.
3. Close Arduino IDE Serial Monitor (it blocks the port).

---

## Sensor Issues

### ❌ Lid opens immediately and stays open (PIR always HIGH)
**Cause:** PIR is still warming up or sensitivity is too high.  
**Fix:**
1. Wait 30–60 seconds after powering on.
2. Adjust the sensitivity potentiometer on the PIR sensor (turn counter-clockwise to reduce).
3. Check for heat sources near the sensor (sunlight, vents).

---

### ❌ Lid never opens (PIR always LOW)
**Fix:**
1. Check wiring — PIR OUT must connect to Arduino Digital Pin 7.
2. Confirm PIR VCC is connected to 5V (not 3.3V).
3. Test PIR alone: open Arduino Serial Monitor and confirm `MOTION_DETECTED` prints when you wave your hand.

---

## Servo Issues

### ❌ Servo doesn't move
**Fix:**
1. Check signal wire (yellow/orange) is on Digital Pin 9.
2. Confirm servo VCC is on 5V and GND on GND.
3. Test servo directly in Arduino IDE:
```cpp
#include <Servo.h>
Servo s;
void setup() { s.attach(9); s.write(90); }
void loop() {}
```

### ❌ Servo twitches/jitters
**Cause:** Insufficient power or noisy signal.  
**Fix:**
1. Add a 100µF capacitor between servo VCC and GND.
2. If using a larger servo, use an external 5V power supply instead of Arduino's 5V pin.

---

## Python Script Issues

### ❌ `ModuleNotFoundError: No module named 'serial'`
**Fix:**
```bash
pip install pyserial
```

### ❌ Script crashes immediately
**Fix:**
1. Ensure Arduino is plugged in before running the script.
2. Confirm the sketch is uploaded and the Arduino IDE Serial Monitor is closed.
3. Check `dustbin.log` for detailed error messages.

---

## General Checklist

Before running for the first time:
- [ ] Sketch uploaded to Arduino without errors
- [ ] Arduino IDE Serial Monitor is **closed**
- [ ] Correct port used in `--port` argument
- [ ] `pyserial` installed (`pip install pyserial`)
- [ ] PIR and Servo wiring matches the wiring diagram
- [ ] Arduino powered via USB to laptop
- [ ] Waited 30–60 seconds for PIR to warm up
