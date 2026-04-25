/*
  Auto Dustbin - Arduino Sketch
  ==============================
  Reads PIR motion sensor and controls servo motor lid.
  Communicates with Python controller over Serial.

  Wiring:
    PIR Sensor  → Digital Pin 7
    Servo Signal → Digital Pin 9
    Servo VCC   → 5V
    Servo GND   → GND
    PIR VCC     → 5V
    PIR GND     → GND
*/

#include <Servo.h>

// --- Pin Definitions ---
const int TRIG_PIN  = 7;
const int ECHO_PIN  = 6;
const int SERVO_PIN = 9;

// --- Settings ---
const int LID_OPEN_ANGLE   = 360;
const int LID_CLOSE_ANGLE  = 0;
const int DETECT_DISTANCE  = 10;  // cm
const int OPEN_DELAY       = 2000; // 2 sec to fully open
const int WAIT_BEFORE_CLOSE = 4000; // 6 sec wait before closing

Servo lidServo;

// --- Get distance from ultrasonic sensor ---
long getDistance() {
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);

  long duration = pulseIn(ECHO_PIN, HIGH);
  long distance = duration * 0.034 / 2;
  return distance;
}

void setup() {
  Serial.begin(9600);
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  lidServo.attach(SERVO_PIN);
  lidServo.write(LID_CLOSE_ANGLE);
  delay(1000);
  Serial.println("READY");
}

void loop() {
  long distance = getDistance();
  Serial.print("Distance: ");
  Serial.print(distance);
  Serial.println(" cm");

  if (distance > 0 && distance <= DETECT_DISTANCE) {
    Serial.println("Hand detected — opening lid...");

    // Slowly open lid over 2 seconds
    for (int angle = LID_CLOSE_ANGLE; angle <= LID_OPEN_ANGLE; angle++) {
      lidServo.write(angle);
      delay(OPEN_DELAY / LID_OPEN_ANGLE);
    }
    Serial.println("Lid open — waiting 6 seconds...");

    // Wait 6 seconds
    delay(WAIT_BEFORE_CLOSE);

    // Slowly close lid
    Serial.println("Closing lid...");
    for (int angle = LID_OPEN_ANGLE; angle >= LID_CLOSE_ANGLE; angle--) {
      lidServo.write(angle);
      delay(15);
    }
    Serial.println("Lid closed.");

    // Small pause before scanning again
    delay(1000);
  }

  delay(100);
}