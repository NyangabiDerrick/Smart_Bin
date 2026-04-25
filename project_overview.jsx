import { useState } from "react";

const tabs = ["Overview", "Flow Diagram", "Wiring", "Files", "Code"];

const fileTree = [
  { name: "auto-dustbin/", type: "folder", depth: 0 },
  { name: "src/", type: "folder", depth: 1 },
  { name: "auto_dustbin.ino", type: "arduino", depth: 2 },
  { name: "dustbin_controller.py", type: "python", depth: 2 },
  { name: "test_dustbin.py", type: "python", depth: 2 },
  { name: "docs/", type: "folder", depth: 1 },
  { name: "system_design.md", type: "doc", depth: 2 },
  { name: "wiring_diagram.md", type: "doc", depth: 2 },
  { name: "troubleshooting.md", type: "doc", depth: 2 },
  { name: "diagrams/", type: "folder", depth: 1 },
  { name: "system_diagrams.md", type: "doc", depth: 2 },
  { name: "README.md", type: "doc", depth: 1 },
  { name: "requirements.txt", type: "config", depth: 1 },
  { name: ".gitignore", type: "config", depth: 1 },
  { name: "LICENSE", type: "doc", depth: 1 },
];

const icons = {
  folder: "📁", python: "🐍", arduino: "⚡", doc: "📄", config: "⚙️"
};

const components = [
  { name: "PIR Sensor", icon: "👁️", pin: "Pin 7", color: "#f59e0b", desc: "Detects motion via infrared" },
  { name: "Arduino Uno", icon: "🔵", pin: "USB", color: "#3b82f6", desc: "Hardware interface & controller" },
  { name: "Servo Motor", icon: "⚙️", pin: "Pin 9", color: "#10b981", desc: "Opens & closes the lid" },
  { name: "Python Script", icon: "🐍", pin: "Serial", color: "#8b5cf6", desc: "Business logic & timing" },
  { name: "Laptop", icon: "💻", pin: "USB", color: "#6b7280", desc: "Runs Python, powers Arduino" },
];

const states = [
  { id: "IDLE", label: "IDLE", color: "#374151", desc: "Lid closed, polling for motion", active: false },
  { id: "OPEN", label: "LID OPEN", color: "#10b981", desc: "Lid open, timer running", active: true },
];

const codeSnippets = {
  "Python Controller": `# Key control loop
while True:
    data = read_sensor(ser)

    if data == "MOTION_DETECTED":
        if not lid_open:
            send_command(ser, "OPEN_LID")
            lid_open = True
        last_motion_time = time.time()

    # Auto-close after N seconds
    if lid_open and (time.time() - last_motion_time >= LID_OPEN_DURATION):
        send_command(ser, "CLOSE_LID")
        lid_open = False

    time.sleep(0.1)`,
  "Arduino Sketch": `// Main loop
void loop() {
  int motionState = digitalRead(PIR_PIN);
  if (motionState == HIGH) {
    Serial.println("MOTION_DETECTED");
  } else {
    Serial.println("NO_MOTION");
  }

  if (Serial.available() > 0) {
    String cmd = Serial.readStringUntil('\\n');
    if (cmd == "OPEN_LID")  lidServo.write(90);
    if (cmd == "CLOSE_LID") lidServo.write(0);
  }
  delay(100);
}`,
};

export default function App() {
  const [activeTab, setActiveTab] = useState("Overview");
  const [activeState, setActiveState] = useState("IDLE");
  const [activeCode, setActiveCode] = useState("Python Controller");

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0f172a",
      color: "#e2e8f0",
      fontFamily: "'Courier New', monospace",
      padding: "24px",
    }}>
      {/* Header */}
      <div style={{ textAlign: "center", marginBottom: "32px" }}>
        <div style={{ fontSize: "40px", marginBottom: "8px" }}>🗑️</div>
        <h1 style={{ fontSize: "28px", fontWeight: "bold", color: "#38bdf8", margin: 0 }}>
          Auto Dustbin
        </h1>
        <p style={{ color: "#64748b", margin: "8px 0 0", fontSize: "14px" }}>
          Arduino Uno · PIR Sensor · Servo Motor · Python
        </p>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: "4px", marginBottom: "24px", borderBottom: "1px solid #1e293b", paddingBottom: "0" }}>
        {tabs.map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)} style={{
            padding: "8px 16px", border: "none", borderRadius: "6px 6px 0 0",
            background: activeTab === tab ? "#1e293b" : "transparent",
            color: activeTab === tab ? "#38bdf8" : "#64748b",
            cursor: "pointer", fontSize: "13px", fontFamily: "inherit",
            borderBottom: activeTab === tab ? "2px solid #38bdf8" : "2px solid transparent",
          }}>{tab}</button>
        ))}
      </div>

      {/* Overview */}
      {activeTab === "Overview" && (
        <div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "20px" }}>
            {components.map(c => (
              <div key={c.name} style={{
                background: "#1e293b", borderRadius: "10px", padding: "16px",
                borderLeft: `3px solid ${c.color}`,
              }}>
                <div style={{ fontSize: "24px", marginBottom: "6px" }}>{c.icon}</div>
                <div style={{ fontWeight: "bold", color: c.color, fontSize: "14px" }}>{c.name}</div>
                <div style={{ color: "#64748b", fontSize: "11px", marginTop: "2px" }}>→ {c.pin}</div>
                <div style={{ color: "#94a3b8", fontSize: "12px", marginTop: "6px" }}>{c.desc}</div>
              </div>
            ))}
          </div>
          <div style={{ background: "#1e293b", borderRadius: "10px", padding: "16px" }}>
            <div style={{ color: "#38bdf8", fontSize: "13px", fontWeight: "bold", marginBottom: "8px" }}>📡 Serial Protocol</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
              <div>
                <div style={{ color: "#64748b", fontSize: "11px", marginBottom: "4px" }}>ARDUINO → PYTHON</div>
                {["MOTION_DETECTED", "NO_MOTION", "LID_OPENED", "LID_CLOSED"].map(m => (
                  <div key={m} style={{ color: "#f59e0b", fontSize: "11px", padding: "3px 0" }}>→ {m}</div>
                ))}
              </div>
              <div>
                <div style={{ color: "#64748b", fontSize: "11px", marginBottom: "4px" }}>PYTHON → ARDUINO</div>
                {["OPEN_LID", "CLOSE_LID"].map(m => (
                  <div key={m} style={{ color: "#10b981", fontSize: "11px", padding: "3px 0" }}>← {m}</div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Flow Diagram */}
      {activeTab === "Flow Diagram" && (
        <div>
          <div style={{ background: "#1e293b", borderRadius: "10px", padding: "20px", marginBottom: "16px" }}>
            <div style={{ color: "#38bdf8", fontSize: "13px", fontWeight: "bold", marginBottom: "16px" }}>State Machine</div>
            <div style={{ display: "flex", gap: "12px", marginBottom: "16px" }}>
              {states.map(s => (
                <button key={s.id} onClick={() => setActiveState(s.id)} style={{
                  flex: 1, padding: "16px", border: `2px solid ${activeState === s.id ? s.color : "#374151"}`,
                  borderRadius: "10px", background: activeState === s.id ? s.color + "22" : "#0f172a",
                  color: activeState === s.id ? s.color : "#64748b", cursor: "pointer",
                  fontFamily: "inherit", fontSize: "14px", fontWeight: "bold",
                }}>
                  {s.label}
                  <div style={{ fontSize: "11px", fontWeight: "normal", marginTop: "6px", color: "#94a3b8" }}>{s.desc}</div>
                </button>
              ))}
            </div>
            {activeState === "IDLE" && (
              <div style={{ color: "#94a3b8", fontSize: "12px", background: "#0f172a", borderRadius: "8px", padding: "12px" }}>
                <div style={{ color: "#f59e0b", marginBottom: "4px" }}>Waiting for motion...</div>
                <div>• Servo at 0° (closed)</div>
                <div>• Reading serial every 100ms</div>
                <div>• Transition: <span style={{ color: "#10b981" }}>MOTION_DETECTED → LID OPEN</span></div>
              </div>
            )}
            {activeState === "OPEN" && (
              <div style={{ color: "#94a3b8", fontSize: "12px", background: "#0f172a", borderRadius: "8px", padding: "12px" }}>
                <div style={{ color: "#10b981", marginBottom: "4px" }}>Lid is open!</div>
                <div>• Servo at 90° (open)</div>
                <div>• Countdown timer running (5 sec)</div>
                <div>• Timer resets on new motion</div>
                <div>• Transition: <span style={{ color: "#f59e0b" }}>Timer expires → IDLE</span></div>
              </div>
            )}
          </div>

          <div style={{ background: "#1e293b", borderRadius: "10px", padding: "16px" }}>
            <div style={{ color: "#38bdf8", fontSize: "13px", fontWeight: "bold", marginBottom: "12px" }}>System Flow</div>
            {[
              { icon: "🔌", label: "Power On", color: "#64748b" },
              { icon: "⚡", label: "Arduino boots → Servo closed → PIR warm-up", color: "#3b82f6" },
              { icon: "🐍", label: "Python connects via serial", color: "#8b5cf6" },
              { icon: "👁️", label: "PIR detects motion → Arduino sends MOTION_DETECTED", color: "#f59e0b" },
              { icon: "📤", label: "Python sends OPEN_LID → Servo rotates to 90°", color: "#10b981" },
              { icon: "⏱️", label: "Timer runs... no motion for 5s", color: "#94a3b8" },
              { icon: "📤", label: "Python sends CLOSE_LID → Servo rotates to 0°", color: "#ef4444" },
            ].map((step, i) => (
              <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: "10px", marginBottom: "10px" }}>
                <div style={{ color: step.color, fontSize: "16px", minWidth: "24px" }}>{step.icon}</div>
                <div style={{ color: step.color, fontSize: "12px", paddingTop: "2px" }}>{step.label}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Wiring */}
      {activeTab === "Wiring" && (
        <div>
          <div style={{ background: "#1e293b", borderRadius: "10px", padding: "16px", marginBottom: "12px" }}>
            <div style={{ color: "#38bdf8", fontSize: "13px", fontWeight: "bold", marginBottom: "12px" }}>PIR Sensor → Arduino</div>
            {[
              { from: "PIR VCC", to: "Arduino 5V", color: "#ef4444", wire: "Red" },
              { from: "PIR OUT", to: "Arduino Pin 7", color: "#f59e0b", wire: "Yellow" },
              { from: "PIR GND", to: "Arduino GND", color: "#1e293b", wire: "Black", border: "#374151" },
            ].map((w, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
                <div style={{ background: "#0f172a", borderRadius: "4px", padding: "4px 8px", fontSize: "11px", color: "#94a3b8", minWidth: "80px" }}>{w.from}</div>
                <div style={{ height: "2px", flex: 1, background: w.color, border: w.border ? `1px solid ${w.border}` : "none" }} />
                <div style={{ background: "#0f172a", borderRadius: "4px", padding: "4px 8px", fontSize: "11px", color: "#94a3b8", minWidth: "110px", textAlign: "right" }}>{w.to}</div>
                <div style={{ fontSize: "10px", color: "#64748b", minWidth: "40px" }}>{w.wire}</div>
              </div>
            ))}
          </div>

          <div style={{ background: "#1e293b", borderRadius: "10px", padding: "16px", marginBottom: "12px" }}>
            <div style={{ color: "#38bdf8", fontSize: "13px", fontWeight: "bold", marginBottom: "12px" }}>Servo Motor → Arduino</div>
            {[
              { from: "Servo VCC (Red)", to: "Arduino 5V", color: "#ef4444", wire: "Red" },
              { from: "Servo GND (Brown)", to: "Arduino GND", color: "#78350f", wire: "Brown" },
              { from: "Servo Signal (Yel)", to: "Arduino Pin 9", color: "#f59e0b", wire: "Yellow" },
            ].map((w, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
                <div style={{ background: "#0f172a", borderRadius: "4px", padding: "4px 8px", fontSize: "11px", color: "#94a3b8", minWidth: "120px" }}>{w.from}</div>
                <div style={{ height: "2px", flex: 1, background: w.color }} />
                <div style={{ background: "#0f172a", borderRadius: "4px", padding: "4px 8px", fontSize: "11px", color: "#94a3b8", minWidth: "110px", textAlign: "right" }}>{w.to}</div>
                <div style={{ fontSize: "10px", color: "#64748b", minWidth: "40px" }}>{w.wire}</div>
              </div>
            ))}
          </div>

          <div style={{ background: "#1e293b", borderRadius: "10px", padding: "16px" }}>
            <div style={{ color: "#f59e0b", fontSize: "12px", fontWeight: "bold", marginBottom: "8px" }}>⚠️ Important Notes</div>
            <div style={{ color: "#94a3b8", fontSize: "12px", lineHeight: "1.8" }}>
              <div>• Allow PIR 30–60 sec warm-up after power on</div>
              <div>• SG90 servo can run from Arduino 5V (500mA max)</div>
              <div>• Close Arduino Serial Monitor before running Python</div>
              <div>• Linux: may need <code style={{ color: "#38bdf8" }}>chmod 666 /dev/ttyUSB0</code></div>
            </div>
          </div>
        </div>
      )}

      {/* Files */}
      {activeTab === "Files" && (
        <div style={{ background: "#1e293b", borderRadius: "10px", padding: "16px" }}>
          <div style={{ color: "#38bdf8", fontSize: "13px", fontWeight: "bold", marginBottom: "12px" }}>Repository Structure</div>
          {fileTree.map((f, i) => (
            <div key={i} style={{
              display: "flex", alignItems: "center", gap: "8px",
              paddingLeft: `${f.depth * 20}px`,
              padding: `6px 8px 6px ${f.depth * 20 + 8}px`,
              borderRadius: "4px",
              background: i % 2 === 0 ? "transparent" : "#0f172a0a",
            }}>
              <span style={{ fontSize: "14px" }}>{icons[f.type]}</span>
              <span style={{
                fontSize: "12px",
                color: f.type === "folder" ? "#38bdf8" : f.type === "python" ? "#a78bfa" : f.type === "arduino" ? "#f59e0b" : "#94a3b8",
                fontWeight: f.type === "folder" ? "bold" : "normal",
              }}>{f.name}</span>
            </div>
          ))}
        </div>
      )}

      {/* Code */}
      {activeTab === "Code" && (
        <div>
          <div style={{ display: "flex", gap: "8px", marginBottom: "12px" }}>
            {Object.keys(codeSnippets).map(k => (
              <button key={k} onClick={() => setActiveCode(k)} style={{
                padding: "8px 14px", border: `1px solid ${activeCode === k ? "#38bdf8" : "#374151"}`,
                borderRadius: "6px", background: activeCode === k ? "#0c4a6e" : "#1e293b",
                color: activeCode === k ? "#38bdf8" : "#64748b",
                cursor: "pointer", fontFamily: "inherit", fontSize: "12px",
              }}>{k}</button>
            ))}
          </div>
          <pre style={{
            background: "#0f172a", borderRadius: "10px", padding: "20px",
            fontSize: "12px", color: "#e2e8f0", overflow: "auto",
            border: "1px solid #1e293b", lineHeight: "1.8", margin: 0,
          }}>{codeSnippets[activeCode]}</pre>
        </div>
      )}
    </div>
  );
}
