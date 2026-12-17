/*
  MatiBondhu field node — Arduino UNO / Nano firmware v1.2.0 (USB only)
  -------------------------------------------------------------
  Streams one JSON line per reading over USB at 115200 baud. Open the
  website's Connect page in Chrome/Edge, choose USB, and pick this board.
  Runs with NO sensors attached in SIMULATE mode, so you can test the link first.

  Board:     Arduino Uno / Nano (Arduino IDE 2.x)
  Libraries: OneWire, DallasTemperature, "DHT sensor library" (Adafruit) + "Adafruit Unified Sensor"
  Wiring:    see WIRING.md

  Serial commands:  READ · INFO · INTERVAL <seconds> · SIM ON · SIM OFF
*/

#include <OneWire.h>
#include <DallasTemperature.h>
#include <DHT.h>

#define DEVICE_ID "MB-2026-005"
#define FW_VERSION "1.2.0"
#define SIMULATE_DEFAULT true   // set false once your sensors are wired
#define READ_INTERVAL_S 5

#define PIN_MOIST_15 A0
#define PIN_MOIST_30 A1
#define PIN_LIGHT    A2
#define PIN_PH       A3
#define PIN_ONEWIRE  4
#define PIN_DHT      7
#define PIN_TRIG     5
#define PIN_ECHO     6
#define PIN_RAIN     2   // interrupt pin

const int   MOIST_DRY_RAW = 520;   // 10-bit ADC, probe in dry air
const int   MOIST_WET_RAW = 260;   // probe in water
const float SENSOR_HEIGHT_CM = 25.0;
const float RAIN_MM_PER_TIP = 0.2;
const float PH_SLOPE = -5.70, PH_OFFSET = 21.34;

OneWire oneWire(PIN_ONEWIRE);
DallasTemperature soilTemp(&oneWire);
DHT dht(PIN_DHT, DHT22);

bool simulate = SIMULATE_DEFAULT;
unsigned long readEveryMs = READ_INTERVAL_S * 1000UL;
unsigned long lastRead = 0;
volatile unsigned long rainTips = 0;
volatile unsigned long lastTipMs = 0;

void onRainTip() {
  unsigned long now = millis();
  if (now - lastTipMs > 200) {
    rainTips++;
    lastTipMs = now;
  }
}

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
  unsigned long us = pulseIn(PIN_ECHO, HIGH, 30000UL);
  if (us == 0) return NAN;
  return SENSOR_HEIGHT_CM - us * 0.0343 / 2.0;
}

// AVR printf has no %f, so print fields one by one and skip missing sensors.
bool first = true;
void field(const char *key, float v, int dp) {
  if (isnan(v) || isinf(v)) return;
  Serial.print(F(",\""));
  Serial.print(key);
  Serial.print(F("\":"));
  Serial.print(v, dp);
}

float sm = 64, sm2 = 70, st = 27.5, at = 31, hu = 72, wl = -8, li = 70, ph = 6.5;
float walk(float v, float amt, float lo, float hi) { return constrain(v + (random(-1000, 1001) / 1000.0) * amt, lo, hi); }

void readAndPrint() {
  float m1, m2, sT, aT, h, w, l, p, rain;
  if (simulate) {
    m1 = sm = walk(sm, 1.5, 20, 90);
    m2 = sm2 = walk(sm2, 1.0, 25, 95);
    sT = st = walk(st, 0.3, 22, 33);
    aT = at = walk(at, 0.4, 24, 38);
    h = hu = walk(hu, 1.5, 45, 95);
    w = wl = walk(wl, 0.6, -20, 6);
    l = li = walk(li, 3, 5, 100);
    p = ph = walk(ph, 0.03, 5.5, 7.5);
    rain = 0;
  } else {
    m1 = pctFromRaw(analogRead(PIN_MOIST_15));
    m2 = pctFromRaw(analogRead(PIN_MOIST_30));
    soilTemp.requestTemperatures();
    sT = soilTemp.getTempCByIndex(0);
    if (sT == DEVICE_DISCONNECTED_C) sT = NAN;
    aT = dht.readTemperature();
    h = dht.readHumidity();
    w = readWaterLevel();
    l = analogRead(PIN_LIGHT) * 100.0 / 1023.0;
    float v = analogRead(PIN_PH) * 5.0 / 1023.0;
    p = v > 0.05 ? constrain(PH_SLOPE * v + PH_OFFSET, 0, 14) : NAN;
    noInterrupts();
    rain = rainTips * RAIN_MM_PER_TIP;
    interrupts();
  }
  Serial.print(F("{\"id\":\"" DEVICE_ID "\",\"fw\":\"" FW_VERSION "\",\"board\":\"Arduino UNO\""));
  if (simulate) Serial.print(F(",\"sim\":true"));
  field("moisture", m1, 1);
  field("moisture2", m2, 1);
  field("soilTemp", sT, 1);
  field("airTemp", aT, 1);
  field("humidity", h, 0);
  field("waterLevel", w, 1);
  field("rainfall", rain, 1);
  field("light", l, 0);
  field("ph", p, 1);
  Serial.println(F("}"));
}

void info() {
  Serial.print(F("{\"id\":\"" DEVICE_ID "\",\"fw\":\"" FW_VERSION "\",\"board\":\"Arduino UNO\",\"sim\":"));
  Serial.print(simulate ? F("true") : F("false"));
  Serial.print(F(",\"interval\":"));
  Serial.print(readEveryMs / 1000);
  Serial.println(F("}"));
}

void handleCommand(String cmd) {
  cmd.trim();
  cmd.toUpperCase();
  if (cmd == F("READ")) lastRead = 0;
  else if (cmd == F("INFO")) info();
  else if (cmd == F("SIM ON")) { simulate = true; info(); }
  else if (cmd == F("SIM OFF")) { simulate = false; info(); }
  else if (cmd.startsWith(F("INTERVAL "))) {
    long s = cmd.substring(9).toInt();
    if (s >= 1 && s <= 3600) readEveryMs = s * 1000UL;
    info();
  } else if (cmd.length()) {
    Serial.print(F("# unknown command: "));
    Serial.println(cmd);
  }
}

void setup() {
  Serial.begin(115200);
  pinMode(PIN_TRIG, OUTPUT);
  pinMode(PIN_ECHO, INPUT);
  pinMode(PIN_RAIN, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(PIN_RAIN), onRainTip, FALLING);
  soilTemp.begin();
  dht.begin();
  randomSeed(analogRead(A5));
  Serial.println(F("# MatiBondhu node " DEVICE_ID " fw " FW_VERSION));
  info();
}

void loop() {
  if (Serial.available()) handleCommand(Serial.readStringUntil('\n'));
  if (lastRead == 0 || millis() - lastRead >= readEveryMs) {
    lastRead = millis();
    if (lastRead == 0) lastRead = 1;
    readAndPrint();
  }
}
