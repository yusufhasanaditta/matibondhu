# MatiBondhu field node — wiring & calibration (v1.2.0)

Start small: **one capacitive moisture probe is enough** to see live data on the website.
Both sketches also run with no sensors at all (`SIMULATE_DEFAULT true`) so you can test the USB / Wi-Fi link first.

## 1. Install

1. Arduino IDE 2.x → *Boards Manager*: install **esp32 by Espressif** (for ESP32) or use the built-in AVR core (UNO/Nano).
2. *Library Manager*: install **OneWire**, **DallasTemperature**, **DHT sensor library** (Adafruit) and **Adafruit Unified Sensor**.
3. Open `matibondhu_esp32.ino` or `matibondhu_uno.ino`, pick the board and port, press **Upload**.
4. Close the Arduino Serial Monitor (only one program can own the port), then open the website → **Connect** → **USB**.

## 2. ESP32 pin map (ESP32 DevKit / WROOM-32)

| Sensor | Sensor pin | ESP32 pin | Notes |
|---|---|---|---|
| Capacitive soil moisture (15 cm) | AOUT | GPIO34 | VCC 3.3 V. ADC1 pins only — ADC2 stops working when Wi-Fi is on |
| Capacitive soil moisture (30 cm) | AOUT | GPIO35 | |
| DS18B20 soil temperature | DATA | GPIO4 | 4.7 kΩ pull-up from DATA to 3.3 V |
| DHT22 air temp & humidity | DATA | GPIO16 | Mount inside a radiation shield, away from the box |
| JSN-SR04T ultrasonic (AWD tube) | TRIG | GPIO5 | Powered from 5 V |
| | ECHO | GPIO18 | **Use a divider** (e.g. 1 kΩ / 2 kΩ) — ECHO is 5 V |
| Tipping-bucket rain gauge | reed switch | GPIO27 ↔ GND | Internal pull-up, 0.2 mm per tip |
| LDR light (optional) | divider mid-point | GPIO32 | LDR + 10 kΩ |
| Analog pH module (optional) | PO | GPIO33 | Keep ≤ 3.3 V on the pin |
| Analog EC/TDS module (optional) | AOUT | GPIO39 (VN) | |
| Battery voltage | divider mid-point | GPIO36 (VP) | 100 kΩ / 100 kΩ from battery + |

## 3. Arduino UNO / Nano pin map

| Sensor | Arduino pin |
|---|---|
| Soil moisture 15 cm / 30 cm | A0 / A1 |
| LDR light | A2 |
| Analog pH | A3 |
| DS18B20 soil temperature | D4 (4.7 kΩ pull-up to 5 V) |
| DHT22 | D7 |
| JSN-SR04T TRIG / ECHO | D5 / D6 |
| Rain gauge reed switch | D2 ↔ GND |

## 4. Connect to the website

**USB (any board):** Chrome or Edge on a computer → `/connect` → USB → *Connect* → choose the port (CP210x, CH340 or "USB Serial"). Readings flow into the dashboard and the prototype model immediately.

**Wi-Fi (ESP32):**
1. Admin panel → **Devices** → register the node (or open an existing one).
2. Copy the *Firmware settings* block (`DEVICE_ID`, `DEVICE_KEY`, `API_URL`) into the top of `matibondhu_esp32.ino`, plus your `WIFI_SSID` / `WIFI_PASS`.
3. Upload. The node posts every `UPLOAD_INTERVAL_S` seconds, and immediately on rain or a fast water rise.
4. On `/connect` → Wi-Fi, enter the device ID to watch it live.

> The MatiBondhu server must be running (`npm start`) and reachable from the node. On a local network use the computer's IP, e.g. `http://192.168.0.10:8787/api/ingest`.

## 5. Calibration

- **Soil moisture:** read the raw value with the probe in dry air (`MOIST_DRY_RAW`) and in a glass of water (`MOIST_WET_RAW`). For field use, calibrate per soil type against oven-dried samples.
- **Water level:** set `SENSOR_HEIGHT_CM` to the height of the sensor face above the soil surface. Negative readings mean water below the surface (AWD re-flood at about −15 cm).
- **pH:** two-point calibration with pH 4.00 and 7.00 buffers → update `PH_SLOPE` and `PH_OFFSET`. Low-cost probes drift; treat as a trend and verify with a lab test.
- **EC:** use a 1.413 mS/cm standard to set `EC_K`. NPK probes are indicative only — never derive a fertiliser dose from them without an SRDI soil test.

## 6. Serial commands

Send a line from the Connect page console: `READ` (read now) · `INFO` · `INTERVAL 10` · `SIM ON` · `SIM OFF`.

## 7. Data format

One JSON object per line (sensors that are not connected are left out):

```json
{"id":"MB-2026-001","fw":"1.2.0","board":"ESP32","moisture":64.2,"moisture2":70.1,"soilTemp":27.5,
 "airTemp":31.2,"humidity":72,"waterLevel":-8.0,"rainfall":0.0,"light":70,"ph":6.5,"ec":1.20,"battery":88}
```

Any board that prints this format works with MatiBondhu.
