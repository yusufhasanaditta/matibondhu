/*
  MatiBondhu field node — ESP32 firmware v1.2.0
  -------------------------------------------------------------
  • Streams one JSON line per reading over USB (115200 baud) — the website's
    Connect page reads it directly in Chrome/Edge (Web Serial).
  • Posts the same reading to the MatiBondhu server over Wi-Fi (HTTP/HTTPS).
  • Runs with NO sensors attached in SIMULATE mode, so you can test the link first.

  Board:     "ESP32 Dev Module" (Arduino IDE 2.x, esp32 core 2.x/3.x)
  Libraries: OneWire, DallasTemperature, "DHT sensor library" (Adafruit) + "Adafruit Unified Sensor"
  Wiring:    see WIRING.md (download page)

  Serial commands (send a line):  READ · INFO · INTERVAL <seconds> · SIM ON · SIM OFF
*/

#include <WiFi.h>
#include <HTTPClient.h>
#include <WiFiClientSecure.h>
#include <OneWire.h>
#include <DallasTemperature.h>
#include <DHT.h>

// ======================= YOUR SETTINGS =======================
#define WIFI_SSID   "your-wifi-name"        // leave "" for USB-only
#define WIFI_PASS   "your-wifi-password"
#define API_URL     "http://192.168.0.10:8787/api/ingest"   // Admin → Devices shows the exact value
#define DEVICE_ID   "MB-2026-001"
#define DEVICE_KEY  "paste-device-key-from-admin"

#define SIMULATE_DEFAULT  true   // true = fake readings (no sensors needed). Set false once wired.
#define READ_INTERVAL_S   5      // USB stream interval
#define UPLOAD_INTERVAL_S 30     // Wi-Fi upload interval (use 900–1800 s in the field)
// =============================================================

#define FW_VERSION "1.2.0"

// ---- Pins (ESP32 ADC1 pins only, so Wi-Fi does not block analog reads) ----
#define PIN_MOIST_15   34   // capacitive soil moisture, 15 cm
#define PIN_MOIST_30   35   // capacitive soil moisture, 30 cm
#define PIN_LIGHT      32   // LDR divider
#define PIN_PH         33   // analog pH module (optional)
#define PIN_EC         39   // analog EC/TDS module (optional, "VN")
#define PIN_BATT       36   // battery divider 100k/100k ("VP")
#define PIN_ONEWIRE    4    // DS18B20 soil temperature (4.7k pull-up to 3.3V)
#define PIN_DHT        16   // DHT22 air temperature & humidity
#define PIN_TRIG       5    // JSN-SR04T trigger
#define PIN_ECHO       18   // JSN-SR04T echo (through a 5V→3.3V divider!)
#define PIN_RAIN       27   // tipping-bucket reed switch to GND

// ---- Calibration (measure your own probe in dry air and in water) ----
const int   MOIST_DRY_RAW = 3000;       // reading in dry air
const int   MOIST_WET_RAW = 1300;       // reading in a glass of water
const float SENSOR_HEIGHT_CM = 25.0;    // ultrasonic face height above the soil surface (top of AWD tube)
const float RAIN_MM_PER_TIP = 0.2;
const float PH_SLOPE = -5.70, PH_OFFSET = 21.34;   // from a 2-point buffer calibration (pH 4 & 7)
const float EC_K = 1.0;                  // cell constant from a 1.413 mS/cm standard
const float BATT_DIVIDER = 2.0;

OneWire oneWire(PIN_ONEWIRE);
DallasTemperature soilTemp(&oneWire);
DHT dht(PIN_DHT, DHT22);

bool simulate = SIMULATE_DEFAULT;
unsigned long readEveryMs = READ_INTERVAL_S * 1000UL;
unsigned long lastRead = 0, lastUpload = 0;
volatile unsigned long rainTips = 0;
volatile unsigned long lastTipMs = 0;
float lastWaterLevel = NAN;

void IRAM_ATTR onRainTip() {
  unsigned long now = millis();
  if (now - lastTipMs > 200) {  // debounce the reed switch
    rainTips++;
    lastTipMs = now;
  }
}

struct Reading {
  float moisture, moisture2, soilTemp, airTemp, humidity, waterLevel, rainfall, light, ph, ec, battery;
};

// ------------------------------- Sensors --------------------------------
float pctFromRaw(int raw) {
  float p = 100.0 * (MOIST_DRY_RAW - raw) / (float)(MOIST_DRY_RAW - MOIST_WET_RAW);
  return constrain(p, 0, 100);
}

float readWaterLevel() {
  digitalWrite(PIN_TRIG, LOW);
  delayMicroseconds(4);
  digitalWrite(PIN_TRIG, HIGH);
  delayMicroseconds(20);
  digitalWrite(PIN_TRIG, LOW);
  unsigned long us = pulseIn(PIN_ECHO, HIGH, 30000);
  if (us == 0) return NAN;
  float distanceCm = us * 0.0343 / 2.0;
  return SENSOR_HEIGHT_CM - distanceCm;  // + above soil, − below soil (AWD tube)
}

Reading readReal() {
  Reading r;
  r.moisture = pctFromRaw(analogRead(PIN_MOIST_15));
  r.moisture2 = pctFromRaw(analogRead(PIN_MOIST_30));
  soilTemp.requestTemperatures();
  float st = soilTemp.getTempCByIndex(0);
  r.soilTemp = (st == DEVICE_DISCONNECTED_C) ? NAN : st;
  r.airTemp = dht.readTemperature();
  r.humidity = dht.readHumidity();
  r.waterLevel = readWaterLevel();
  noInterrupts();
  unsigned long tips = rainTips;
  interrupts();
  r.rainfall = tips * RAIN_MM_PER_TIP;  // since boot / last upload
  r.light = analogRead(PIN_LIGHT) * 100.0 / 4095.0;
  float phV = analogReadMilliVolts(PIN_PH) / 1000.0;
  r.ph = (phV > 0.05) ? constrain(PH_SLOPE * phV + PH_OFFSET, 0, 14) : NAN;
  float ecV = analogReadMilliVolts(PIN_EC) / 1000.0;
  r.ec = (ecV > 0.05) ? EC_K * (133.42 * ecV * ecV * ecV - 255.86 * ecV * ecV + 857.39 * ecV) / 1000.0 : NAN; // dS/m, uncompensated
  float bV = analogReadMilliVolts(PIN_BATT) / 1000.0 * BATT_DIVIDER;
  r.battery = (bV > 2.5) ? constrain((bV - 3.3) / (4.2 - 3.3) * 100.0, 0, 100) : NAN;
  return r;
}

// Bounded random walk so a bare board produces believable numbers.
Reading sim = { 64, 70, 27.5, 31, 72, -8, 0, 70, 6.5, 1.2, 88 };
float walk(float v, float amt, float lo, float hi) { return constrain(v + (random(-1000, 1001) / 1000.0) * amt, lo, hi); }
Reading readSim() {
  sim.moisture = walk(sim.moisture, 1.5, 20, 90);
  sim.moisture2 = walk(sim.moisture2, 1.0, 25, 95);
  sim.soilTemp = walk(sim.soilTemp, 0.3, 22, 33);
  sim.airTemp = walk(sim.airTemp, 0.4, 24, 38);
  sim.humidity = walk(sim.humidity, 1.5, 45, 95);
  sim.waterLevel = walk(sim.waterLevel, 0.6, -20, 6);
  sim.light = walk(sim.light, 3, 5, 100);
  sim.ph = walk(sim.ph, 0.03, 5.5, 7.5);
  sim.ec = walk(sim.ec, 0.03, 0.4, 3);
  sim.battery = walk(sim.battery, 0.2, 60, 100);
  return sim;
}

// --------------------------------- JSON ---------------------------------
void addNum(String &s, const char *key, float v, int dp) {
  if (isnan(v) || isinf(v)) return;  // skip sensors that are not connected
  s += ",\"";
  s += key;
  s += "\":";
  s += String(v, dp);
}

String toJson(const Reading &r, bool withKey) {
  String s = "{\"id\":\"" DEVICE_ID "\",\"fw\":\"" FW_VERSION "\",\"board\":\"ESP32\"";
  if (simulate) s += ",\"sim\":true";
  if (withKey) s += ",\"key\":\"" DEVICE_KEY "\"";
  addNum(s, "moisture", r.moisture, 1);
  addNum(s, "moisture2", r.moisture2, 1);
  addNum(s, "soilTemp", r.soilTemp, 1);
  addNum(s, "airTemp", r.airTemp, 1);
  addNum(s, "humidity", r.humidity, 0);
  addNum(s, "waterLevel", r.waterLevel, 1);
  addNum(s, "rainfall", r.rainfall, 1);
  addNum(s, "light", r.light, 0);
  addNum(s, "ph", r.ph, 1);
  addNum(s, "ec", r.ec, 2);
  addNum(s, "battery", r.battery, 0);
  s += "}";
  return s;
}

// -------------------------------- Network -------------------------------
bool wifiWanted() { return strlen(WIFI_SSID) > 0; }

void ensureWifi() {
  if (!wifiWanted() || WiFi.status() == WL_CONNECTED) return;
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASS);
  unsigned long t0 = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - t0 < 8000) delay(200);
  Serial.println(WiFi.status() == WL_CONNECTED ? String("# wifi connected ") + WiFi.localIP().toString() : String("# wifi failed — will retry"));
}

void upload(const Reading &r) {
  ensureWifi();
  if (WiFi.status() != WL_CONNECTED) return;
  HTTPClient http;
  WiFiClientSecure tls;
  String url = API_URL;
  if (url.startsWith("https")) {
    tls.setInsecure();  // prototype only — pin the server certificate for a field deployment
    http.begin(tls, url);
  } else {
    http.begin(url);
  }
  http.addHeader("Content-Type", "application/json");
  int code = http.POST(toJson(r, true));
  Serial.printf("# upload %d\n", code);
  if (code == 200) {
    noInterrupts();
    rainTips = 0;  // rainfall is reported per upload window
    interrupts();
  }
  http.end();
}

// -------------------------------- Commands ------------------------------
void info() {
  Serial.print("{\"id\":\"" DEVICE_ID "\",\"fw\":\"" FW_VERSION "\",\"board\":\"ESP32\",\"sim\":");
  Serial.print(simulate ? "true" : "false");
  Serial.print(",\"wifi\":\"");
  Serial.print(!wifiWanted() ? "off" : WiFi.status() == WL_CONNECTED ? "connected" : "disconnected");
  Serial.print("\",\"interval\":");
  Serial.print(readEveryMs / 1000);
  Serial.println("}");
}

void handleCommand(String cmd) {
  cmd.trim();
  cmd.toUpperCase();
  if (cmd == "READ") lastRead = 0;
  else if (cmd == "INFO") info();
  else if (cmd == "SIM ON") { simulate = true; info(); }
  else if (cmd == "SIM OFF") { simulate = false; info(); }
  else if (cmd.startsWith("INTERVAL ")) {
    long s = cmd.substring(9).toInt();
    if (s >= 1 && s <= 3600) readEveryMs = s * 1000UL;
    info();
  } else if (cmd.length()) Serial.println("# unknown command: " + cmd);
}

// ------------------------------ Arduino ---------------------------------
void setup() {
  Serial.begin(115200);
  delay(300);
  pinMode(PIN_TRIG, OUTPUT);
  pinMode(PIN_ECHO, INPUT);
  pinMode(PIN_RAIN, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(PIN_RAIN), onRainTip, FALLING);
  analogReadResolution(12);
  soilTemp.begin();
  dht.begin();
  randomSeed(esp_random());
  Serial.println("# MatiBondhu node " DEVICE_ID " fw " FW_VERSION);
  info();
  ensureWifi();
}

void loop() {
  if (Serial.available()) handleCommand(Serial.readStringUntil('\n'));

  unsigned long now = millis();
  if (lastRead == 0 || now - lastRead >= readEveryMs) {
    lastRead = now;
    Reading r = simulate ? readSim() : readReal();
    Serial.println(toJson(r, false));

    // Upload on schedule, or immediately on rain or a fast water rise (proposal §7.2).
    bool rainEvent = rainTips > 0 && now - lastTipMs < readEveryMs;
    bool fastRise = !isnan(lastWaterLevel) && !isnan(r.waterLevel) && r.waterLevel - lastWaterLevel > 3;
    lastWaterLevel = r.waterLevel;
    if (wifiWanted() && (lastUpload == 0 || now - lastUpload >= UPLOAD_INTERVAL_S * 1000UL || rainEvent || fastRise)) {
      lastUpload = now;
      upload(r);
    }
  }
  delay(20);
}
