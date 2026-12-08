/*
  School Attendance + Auto-Door Servo + ILI9341 TFT (Room 401 NEW BLDG + 12-Hr Time)
  ────────────────────────────────────────────────────────────────────────────────────
  SPI Shared Bus : SCK=18, MISO=19, MOSI=23
  RFID (MFRC522) : SS=21, RST=22 (VCC = 3.3V)
  TFT LCD (SPI)  : CS=5, DC=4, RST=16, SCK=18, MOSI=23 (VCC/LED = 3.3V)
  Green LED      : GPIO 25
  Red LED        : GPIO 26
  Buzzer         : GPIO 27
  Servo          : GPIO 13 (VCC -> dedicated 5V/battery rail, GND -> common GND)

  Serial Commands (115200 baud):
    ADD <UID>|<ID_NUMBER>|<NAME>|<SECTION_OR_ROLE>
    ROOM <NEW_ROOM_NAME>
    LIST
    COUNT
    TIME
    OPEN
    CLOSE
    HELP
*/

#include <WiFi.h>
#include <HTTPClient.h>
#include <WiFiClientSecure.h>
#include <SPI.h>
#include <MFRC522.h>
#include <ArduinoJson.h>
#include <Adafruit_GFX.h>
#include <Adafruit_ILI9341.h>
#include <time.h>

// ── Wi-Fi & Supabase Credentials ───────────────────────────────────────────
const char* WIFI_SSID = "Miss Ka Ba";
const char* WIFI_PASS = "jojoho04";

const char* SUPABASE_BASE_URL       = "https://sccfwkfkyiqzpsudumjd.supabase.co";
const char* SUPABASE_STUDENTS_URL   = "https://sccfwkfkyiqzpsudumjd.supabase.co/rest/v1/students";
const char* SUPABASE_ATTENDANCE_URL = "https://sccfwkfkyiqzpsudumjd.supabase.co/rest/v1/attendance";
const char* SUPABASE_API_KEY        = "sb_publishable_ALmxIIWiuZQuFETtOWE58g_B1N1k2Hr";

// ── Room & NTP / Timezone Settings (Philippines = UTC+8) ───────────────────
String      ROOM_NO           = "401 NEW BLDG";
const char* NTP_SERVER_1      = "pool.ntp.org";
const char* NTP_SERVER_2      = "time.nist.gov";
const long  GMT_OFFSET_SEC    = 8 * 3600;
const int   DAYLIGHT_OFFSET   = 0;

// ── Hardware Pins & Servo/TFT Config ───────────────────────────────────────
#define RFID_SS          21
#define RFID_RST         22
#define SPI_SCK          18
#define SPI_MISO         19
#define SPI_MOSI         23

#define TFT_CS           5
#define TFT_DC           4
#define TFT_RST          16

#define PIN_LED_GREEN    25
#define PIN_LED_RED      26
#define PIN_BUZZER       27
#define PIN_SERVO        13

#define SERVO_FREQ_HZ    50
#define SERVO_RES_BITS   12
#define SERVO_MIN_US     500
#define SERVO_MAX_US     2400

#define DOOR_CLOSED_ANGLE  180
#define DOOR_OPEN_ANGLE    0
#define DOOR_OPEN_MS       3500

#define MAX_ROSTER       50
#define SCAN_COOLDOWN_MS 2500

MFRC522 mfrc522(RFID_SS, RFID_RST);
Adafruit_ILI9341 tft = Adafruit_ILI9341(TFT_CS, TFT_DC, TFT_RST);

struct PersonRecord {
  String uid;
  String personId;
  String name;
  String sectionOrRole;
  bool   isTeacher;
  bool   isInside;
};

PersonRecord roster[MAX_ROSTER];
int rosterCount = 0;

bool          rfidReady         = false;
bool          tftReady          = false;
bool          timeSynced        = false;
bool          doorIsOpen        = false;
bool          showingScanScreen = false;
unsigned long doorOpenedAtMs    = 0;
unsigned long scanScreenUntilMs = 0;
String        lastUid           = "";
unsigned long lastSameUidMs     = 0;
unsigned long lastHeartbeatMs   = 0;
unsigned long scanCount         = 0;
String        serialBuffer      = "";

bool detectTeacherRole(const String& roleRaw) {
  String r = roleRaw;
  r.toLowerCase();
  return (r.indexOf("teacher") >= 0 ||
          r.indexOf("faculty") >= 0 ||
          r.indexOf("prof")    >= 0 ||
          r.indexOf("instr")   >= 0);
}

int getStudentsInsideCount() {
  int count = 0;
  for (int i = 0; i < rosterCount; i++) {
    if (!roster[i].isTeacher && roster[i].isInside) count++;
  }
  return count;
}

int getTeachersInsideCount() {
  int count = 0;
  for (int i = 0; i < rosterCount; i++) {
    if (roster[i].isTeacher && roster[i].isInside) count++;
  }
  return count;
}

String fitText(const String& text, int maxChars) {
  if ((int)text.length() <= maxChars) return text;
  if (maxChars <= 3) return text.substring(0, maxChars);
  return text.substring(0, maxChars - 3) + "...";
}

String urlEncode(const String& str) {
  String encoded = "";
  char buf[4];
  for (size_t i = 0; i < str.length(); i++) {
    char c = str[i];
    if (isalnum((unsigned char)c) || c == '-' || c == '_' || c == '.' || c == '~') {
      encoded += c;
    } else {
      snprintf(buf, sizeof(buf), "%%%02X", (unsigned char)c);
      encoded += buf;
    }
  }
  return encoded;
}

uint32_t angleToDuty(int angle) {
  angle = constrain(angle, 0, 180);
  uint32_t pulseUs = map(angle, 0, 180, SERVO_MIN_US, SERVO_MAX_US);
  uint32_t maxDuty = (1UL << SERVO_RES_BITS) - 1;
  uint32_t periodUs = 1000000UL / SERVO_FREQ_HZ;
  return (pulseUs * maxDuty) / periodUs;
}

void writeServoAngle(int angle) {
  ledcWrite(PIN_SERVO, angleToDuty(angle));
}

void setLed(int pin, bool state) {
  if (pin >= 0) digitalWrite(pin, state ? HIGH : LOW);
}

void pulseLed(int pin, int times = 1, int onMs = 150, int offMs = 70) {
  if (pin < 0) return;
  for (int i = 0; i < times; i++) {
    digitalWrite(pin, HIGH);
    delay(onMs);
    digitalWrite(pin, LOW);
    if (i < times - 1) delay(offMs);
  }
}

void beep(int count, int onMs = 80, int offMs = 60, int freqHz = 2200) {
  if (PIN_BUZZER < 0) return;
  for (int i = 0; i < count; i++) {
    tone(PIN_BUZZER, freqHz);
    delay(onMs);
    noTone(PIN_BUZZER);
    digitalWrite(PIN_BUZZER, LOW);
    if (i < count - 1) delay(offMs);
  }
}

bool syncTimeNTP(unsigned long timeoutMs = 8000) {
  if (WiFi.status() != WL_CONNECTED) {
    timeSynced = false;
    return false;
  }

  configTime(GMT_OFFSET_SEC, DAYLIGHT_OFFSET, NTP_SERVER_1, NTP_SERVER_2);
  struct tm timeinfo;
  unsigned long start = millis();

  while (!getLocalTime(&timeinfo, 200)) {
    if (millis() - start >= timeoutMs) {
      timeSynced = false;
      Serial.println("NTP sync timed out.");
      return false;
    }
  }

  timeSynced = true;
  return true;
}

String getFormattedTimestamp() {
  struct tm timeinfo;
  if (!getLocalTime(&timeinfo, 50)) {
    return "TIME UNSYNCED";
  }
  char buf[28];
  strftime(buf, sizeof(buf), "%Y-%m-%d %I:%M:%S %p", &timeinfo);
  return String(buf);
}

String getSqlDateString() {
  struct tm timeinfo;
  if (!getLocalTime(&timeinfo, 50)) {
    return "2026-12-06";
  }
  char buf[12];
  strftime(buf, sizeof(buf), "%Y-%m-%d", &timeinfo);
  return String(buf);
}

String getSqlTimeString() {
  struct tm timeinfo;
  if (!getLocalTime(&timeinfo, 50)) {
    return "00:00:00";
  }
  char buf[10];
  strftime(buf, sizeof(buf), "%H:%M:%S", &timeinfo);
  return String(buf);
}

void beginTftSpi() {
  digitalWrite(RFID_SS, HIGH);
  SPI.setFrequency(4000000);
  tft.setTextWrap(false);
}

void endTftSpi() {
  SPI.setFrequency(1000000);
}

void drawBottomCountsColumns(uint16_t accentColor) {
  int studentsInside = getStudentsInsideCount();
  int teachersInside = getTeachersInsideCount();

  tft.drawFastHLine(8, 166, 304, accentColor);
  tft.drawFastVLine(160, 170, 64, accentColor);

  tft.setTextSize(1);
  tft.setTextColor(ILI9341_LIGHTGREY);
  tft.setCursor(16, 174);
  tft.print("NO. STUDENTS INSIDE");

  tft.setTextSize(3);
  tft.setTextColor(ILI9341_CYAN);
  tft.setCursor(16, 194);
  tft.print(studentsInside);

  tft.setTextSize(1);
  tft.setTextColor(ILI9341_LIGHTGREY);
  tft.setCursor(170, 174);
  tft.print("NO. TEACHERS INSIDE");

  tft.setTextSize(3);
  tft.setTextColor(ILI9341_YELLOW);
  tft.setCursor(170, 194);
  tft.print(teachersInside);
}

void drawReadyScreen(const String& subNote = "Waiting for card...") {
  if (!tftReady) return;
  beginTftSpi();
  tft.fillScreen(ILI9341_BLACK);

  tft.setTextSize(2);
  tft.setTextColor(ILI9341_CYAN);
  tft.setCursor(10, 6);
  tft.print(fitText("RM: " + ROOM_NO, 24));

  tft.setTextSize(1);
  tft.setTextColor(ILI9341_WHITE);
  tft.setCursor(10, 26);
  tft.print(getFormattedTimestamp());
  tft.drawFastHLine(8, 38, 304, ILI9341_GREEN);

  tft.setTextSize(4);
  tft.setTextColor(ILI9341_GREEN);
  tft.setCursor(14, 46);
  tft.print("READY");

  tft.setTextSize(3);
  tft.setTextColor(ILI9341_WHITE);
  tft.setCursor(14, 90);
  tft.print("TAP RFID CARD");

  tft.setTextSize(2);
  tft.setTextColor(ILI9341_LIGHTGREY);
  tft.setCursor(14, 130);
  tft.print(fitText(subNote + (doorIsOpen ? " [OPEN]" : ""), 24));

  drawBottomCountsColumns(ILI9341_GREEN);
  endTftSpi();
}

void drawScanScreen(const String& statusTitle,
                    const String& personName,
                    const String& idAndRoleLine,
                    const String& timestampStr,
                    uint16_t statusColor) {
  if (!tftReady) return;
  beginTftSpi();
  tft.fillScreen(ILI9341_BLACK);

  tft.setTextSize(3);
  tft.setTextColor(statusColor);
  tft.setCursor(10, 6);
  tft.print(fitText(statusTitle, 15));

  tft.setTextSize(1);
  tft.setTextColor(ILI9341_CYAN);
  tft.setCursor(10, 34);
  tft.print(fitText("ROOM: " + ROOM_NO + "  |  " + timestampStr, 50));
  tft.drawFastHLine(8, 46, 304, statusColor);

  tft.setTextSize(2);
  tft.setTextColor(ILI9341_WHITE);
  tft.setCursor(10, 56);
  tft.print(fitText(personName, 25));

  tft.setTextSize(2);
  tft.setTextColor(ILI9341_LIGHTGREY);
  tft.setCursor(10, 84);
  tft.print(fitText(idAndRoleLine, 25));

  tft.setTextSize(2);
  tft.setTextColor(doorIsOpen ? ILI9341_GREEN : ILI9341_ORANGE);
  tft.setCursor(10, 114);
  tft.print(fitText("RM " + ROOM_NO + (doorIsOpen ? " | OPEN" : " | CLOSED"), 25));

  tft.setTextSize(1);
  tft.setTextColor(ILI9341_LIGHTGREY);
  tft.setCursor(10, 144);
  tft.print("SCANNED: " + timestampStr);

  drawBottomCountsColumns(statusColor);
  endTftSpi();

  showingScanScreen = true;
  scanScreenUntilMs = millis() + DOOR_OPEN_MS;
}

void openDoor() {
  bool wasAlreadyOpen = doorIsOpen;
  writeServoAngle(DOOR_OPEN_ANGLE);
  doorIsOpen = true;
  doorOpenedAtMs = millis();
  if (wasAlreadyOpen) {
    Serial.printf("Door status      : STAYING OPEN (timer extended for %d ms)\n", DOOR_OPEN_MS);
  } else {
    Serial.printf("Door status      : OPEN (%d deg for %d ms)\n", DOOR_OPEN_ANGLE, DOOR_OPEN_MS);
  }
}

void closeDoor() {
  writeServoAngle(DOOR_CLOSED_ANGLE);
  doorIsOpen = false;
  Serial.printf("Door status      : CLOSED (%d deg)\n", DOOR_CLOSED_ANGLE);
}

void updateTimersAndScreens() {
  unsigned long nowMs = millis();

  if (doorIsOpen && (nowMs - doorOpenedAtMs >= DOOR_OPEN_MS)) {
    closeDoor();
  }

  if (rfidReady && showingScanScreen && (nowMs >= scanScreenUntilMs) && !doorIsOpen) {
    showingScanScreen = false;
    drawReadyScreen("Waiting for card...");
  }
}

void releaseCard() {
  mfrc522.PICC_HaltA();
  mfrc522.PCD_StopCrypto1();
}

void serialRule() {
  Serial.println("────────────────────────────────────────");
}

void serialHeader(const char* title) {
  serialRule();
  Serial.println(title);
  serialRule();
}

// Helper to insert/update a person in local RAM roster[]
int upsertLocalRoster(const String& uidRaw, const String& personId, const String& name, const String& sectionOrRole) {
  String uid = uidRaw;
  uid.trim();
  uid.toUpperCase();

  bool isTeacher = detectTeacherRole(sectionOrRole);

  for (int i = 0; i < rosterCount; i++) {
    if (roster[i].uid == uid) {
      roster[i].personId      = personId;
      roster[i].name          = name;
      roster[i].sectionOrRole = sectionOrRole;
      roster[i].isTeacher     = isTeacher;
      return i;
    }
  }

  if (rosterCount >= MAX_ROSTER) {
    return -1;
  }

  roster[rosterCount] = { uid, personId, name, sectionOrRole, isTeacher, false };
  rosterCount++;
  return rosterCount - 1;
}

void addPerson(const String& uidRaw, const String& personId, const String& name, const String& sectionOrRole) {
  String uid = uidRaw;
  uid.trim();
  uid.toUpperCase();

  if (uid.length() == 0 || name.length() == 0) {
    Serial.println("ERROR: UID and Name are required.");
    pulseLed(PIN_LED_RED, 2, 120, 80);
    return;
  }

  int idx = upsertLocalRoster(uid, personId, name, sectionOrRole);
  if (idx < 0) {
    Serial.println("ERROR: Roster full.");
    pulseLed(PIN_LED_RED, 3, 120, 80);
    beep(3, 120, 80, 1200);
    return;
  }

  Serial.println("REGISTERED CARD (LOCAL):");
  Serial.printf("  UID          : %s\n", uid.c_str());
  Serial.printf("  ID Number    : %s\n", personId.c_str());
  Serial.printf("  Name         : %s\n", name.c_str());
  Serial.printf("  Section/Role : %s (%s)\n", sectionOrRole.c_str(), roster[idx].isTeacher ? "TEACHER" : "STUDENT");

  drawScanScreen("REGISTERED", name, personId + " | " + sectionOrRole, getFormattedTimestamp(), ILI9341_GREEN);
  pulseLed(PIN_LED_GREEN, 2, 120, 80);
  beep(1, 90, 50, 2400);
}

void printRoster() {
  serialHeader("REGISTERED STUDENTS / TEACHERS (CACHED)");
  Serial.printf("Room: %s | Inside -> Students: %d | Teachers: %d (Total: %d)\n",
                ROOM_NO.c_str(), getStudentsInsideCount(), getTeachersInsideCount(), rosterCount);
  if (rosterCount == 0) {
    Serial.println("No cards cached in RAM yet.");
  } else {
    for (int i = 0; i < rosterCount; i++) {
      Serial.printf("%2d. [%s] %s — %s (%s) [%s] | %s\n",
                    i + 1,
                    roster[i].uid.c_str(),
                    roster[i].personId.c_str(),
                    roster[i].name.c_str(),
                    roster[i].sectionOrRole.c_str(),
                    roster[i].isTeacher ? "TEACHER" : "STUDENT",
                    roster[i].isInside ? "INSIDE" : "OUTSIDE");
    }
  }
  serialRule();
  Serial.println();
}

void printHelp() {
  serialHeader("SERIAL COMMANDS");
  Serial.println("ADD <UID>|<ID_NUMBER>|<NAME>|<SECTION_OR_ROLE>");
  Serial.println("ROOM <NEW_ROOM> - Change room label (Current: " + ROOM_NO + ")");
  Serial.println("LIST  - Show cached roster & student/teacher counts");
  Serial.println("COUNT - Show Students Inside & Teachers Inside");
  Serial.println("TIME  - Show current synced 12-hour PHT date & time");
  Serial.println("OPEN  - Manually open servo door");
  Serial.println("CLOSE - Manually close servo door");
  Serial.println("HELP  - Show commands");
  serialRule();
  Serial.println();
}

void handleSerialCommand(String line) {
  line.trim();
  if (line.length() == 0) return;

  String upper = line;
  upper.toUpperCase();

  if (upper == "LIST") {
    printRoster();
    return;
  }
  if (upper == "COUNT") {
    Serial.printf("Room: %s | Students Inside: %d | Teachers Inside: %d\n",
                  ROOM_NO.c_str(), getStudentsInsideCount(), getTeachersInsideCount());
    showingScanScreen = false;
    drawReadyScreen("Counts updated");
    return;
  }
  if (upper == "TIME") {
    if (!timeSynced && WiFi.status() == WL_CONNECTED) syncTimeNTP();
    String ts = getFormattedTimestamp();
    Serial.println("Current PHT Time : " + ts);
    showingScanScreen = false;
    drawReadyScreen("Time refreshed");
    return;
  }
  if (upper.startsWith("ROOM ")) {
    String newRoom = line.substring(5);
    newRoom.trim();
    if (newRoom.length() > 0) {
      ROOM_NO = newRoom;
      Serial.println("Room updated to  : " + ROOM_NO);
      showingScanScreen = false;
      drawReadyScreen("Room: " + ROOM_NO);
    }
    return;
  }
  if (upper == "OPEN") {
    openDoor();
    drawScanScreen("DOOR OPEN", "Manual Override", "Room: " + ROOM_NO, getFormattedTimestamp(), ILI9341_GREEN);
    return;
  }
  if (upper == "CLOSE") {
    closeDoor();
    showingScanScreen = false;
    drawReadyScreen("Door closed");
    return;
  }
  if (upper == "HELP") {
    printHelp();
    return;
  }
  if (upper.startsWith("ADD ")) {
    String payload = line.substring(4);
    int p1 = payload.indexOf('|');
    int p2 = (p1 >= 0) ? payload.indexOf('|', p1 + 1) : -1;
    int p3 = (p2 >= 0) ? payload.indexOf('|', p2 + 1) : -1;

    if (p1 < 0 || p2 < 0 || p3 < 0) {
      Serial.println("FORMAT ERROR. Use: ADD <UID>|<ID_NUMBER>|<NAME>|<SECTION_OR_ROLE>");
      pulseLed(PIN_LED_RED, 2, 120, 80);
      beep(3, 100, 70, 1200);
      return;
    }

    String uid           = payload.substring(0, p1);
    String personId      = payload.substring(p1 + 1, p2);
    String name          = payload.substring(p2 + 1, p3);
    String sectionOrRole = payload.substring(p3 + 1);

    uid.trim();
    personId.trim();
    name.trim();
    sectionOrRole.trim();

    addPerson(uid, personId, name, sectionOrRole);
    return;
  }

  Serial.println("Unknown command. Type HELP.");
}

void pollSerial() {
  while (Serial.available()) {
    char c = (char)Serial.read();
    if (c == '\n') {
      handleSerialCommand(serialBuffer);
      serialBuffer = "";
    } else if (c != '\r') {
      serialBuffer += c;
    }
  }
}

void connectWiFi() {
  if (WiFi.status() == WL_CONNECTED) return;
  Serial.printf("Connecting to Wi-Fi (%s)", WIFI_SSID);
  WiFi.begin(WIFI_SSID, WIFI_PASS);
  unsigned long start = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - start < 15000) {
    delay(500);
    Serial.print(".");
  }
  Serial.println();
  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("Wi-Fi connected | IP: " + WiFi.localIP().toString());
    if (syncTimeNTP()) {
      Serial.println("NTP synced      | PHT: " + getFormattedTimestamp());
    }
  } else {
    Serial.println("Wi-Fi not connected yet (will retry on scan).");
  }
}

// Queries Supabase `students` table for matching `rfid_uid` and caches into roster[]
int lookupStudentInSupabase(const String& uid) {
  if (WiFi.status() != WL_CONNECTED) {
    connectWiFi();
  }
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("Supabase lookup skipped: Wi-Fi not connected.");
    return -1;
  }

  String cleanUid = uid;
  cleanUid.trim();
  cleanUid.toUpperCase();

  String url = String(SUPABASE_STUDENTS_URL) +
               "?rfid_uid=eq." + urlEncode(cleanUid) +
               "&select=student_id,name,first_name,last_name,class_name&limit=1";

  WiFiClientSecure client;
  client.setInsecure();

  HTTPClient http;
  http.setTimeout(7000);
  if (!http.begin(client, url)) {
    Serial.println("Supabase lookup begin() failed.");
    return -1;
  }

  http.addHeader("apikey", SUPABASE_API_KEY);
  http.addHeader("Authorization", String("Bearer ") + SUPABASE_API_KEY);

  int httpCode = http.GET();
  String resp = http.getString();
  http.end();

  Serial.printf("Supabase GET (students) -> HTTP %d\n", httpCode);
  if (httpCode != 200) {
    if (resp.length() > 0) Serial.println("Supabase lookup error: " + resp);
    return -1;
  }

  JsonDocument doc;
  DeserializationError err = deserializeJson(doc, resp);
  if (err || !doc.is<JsonArray>() || doc.size() == 0) {
    return -1; // No student row matches this rfid_uid
  }

  JsonObject row    = doc[0];
  String studentId  = row["student_id"] | "";
  String fullName   = row["name"] | "";
  String firstName  = row["first_name"] | "";
  String lastName   = row["last_name"] | "";
  String className  = row["class_name"] | ROOM_NO;

  if (fullName.length() == 0) {
    fullName = firstName + (firstName.length() > 0 && lastName.length() > 0 ? " " : "") + lastName;
  }
  if (fullName.length() == 0) fullName = "Student";
  if (className.length() == 0) className = ROOM_NO;

  return upsertLocalRoster(cleanUid, studentId, fullName, className);
}

// Inserts a valid row into `attendance`: student_id, class, date, time_in, status
bool postAttendanceToSupabase(const String& studentId,
                              const String& className,
                              const String& dateStr,
                              const String& timeInStr,
                              const String& statusStr) {
  if (WiFi.status() != WL_CONNECTED) {
    connectWiFi();
  }
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("Supabase sync skipped: Wi-Fi not connected.");
    return false;
  }

  JsonDocument doc;
  doc["student_id"] = studentId;
  doc["class"]      = className;
  doc["date"]       = dateStr;
  doc["time_in"]    = timeInStr;
  doc["status"]     = statusStr;

  String body;
  serializeJson(doc, body);

  WiFiClientSecure client;
  client.setInsecure();

  HTTPClient http;
  http.setTimeout(7000);
  if (!http.begin(client, SUPABASE_ATTENDANCE_URL)) {
    Serial.println("Supabase HTTPS begin() failed.");
    return false;
  }

  http.addHeader("Content-Type", "application/json");
  http.addHeader("apikey", SUPABASE_API_KEY);
  http.addHeader("Authorization", String("Bearer ") + SUPABASE_API_KEY);
  http.addHeader("Prefer", "return=minimal");

  int httpCode = http.POST(body);
  String resp = http.getString();
  http.end();

  Serial.printf("Supabase POST (attendance) -> HTTP %d\n", httpCode);
  if (httpCode < 200 || httpCode >= 300) {
    if (resp.length() > 0) Serial.println("Supabase error: " + resp);
    return false;
  }
  return true;
}

// Updates `time_out` on today's attendance row for `studentId` where `time_out` is still null
bool patchTimeOutInSupabase(const String& studentId,
                            const String& dateStr,
                            const String& timeOutStr) {
  if (WiFi.status() != WL_CONNECTED) {
    connectWiFi();
  }
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("Supabase time_out skipped: Wi-Fi not connected.");
    return false;
  }

  String url = String(SUPABASE_ATTENDANCE_URL) +
               "?student_id=eq." + urlEncode(studentId) +
               "&date=eq." + urlEncode(dateStr) +
               "&time_out=is.null";

  JsonDocument doc;
  doc["time_out"] = timeOutStr;

  String body;
  serializeJson(doc, body);

  WiFiClientSecure client;
  client.setInsecure();

  HTTPClient http;
  http.setTimeout(7000);
  if (!http.begin(client, url)) {
    Serial.println("Supabase PATCH begin() failed.");
    return false;
  }

  http.addHeader("Content-Type", "application/json");
  http.addHeader("apikey", SUPABASE_API_KEY);
  http.addHeader("Authorization", String("Bearer ") + SUPABASE_API_KEY);
  http.addHeader("Prefer", "return=minimal");

  int httpCode = http.PATCH(body);
  String resp = http.getString();
  http.end();

  Serial.printf("Supabase PATCH (time_out) -> HTTP %d\n", httpCode);
  if (httpCode < 200 || httpCode >= 300) {
    if (resp.length() > 0) Serial.println("Supabase PATCH error: " + resp);
    return false;
  }
  return true;
}

String uidToString() {
  String uid = "";
  for (byte i = 0; i < mfrc522.uid.size; i++) {
    if (mfrc522.uid.uidByte[i] < 0x10) uid += "0";
    uid += String(mfrc522.uid.uidByte[i], HEX);
  }
  uid.toUpperCase();
  return uid;
}

void hardResetRfid() {
  pinMode(RFID_RST, OUTPUT);
  digitalWrite(RFID_RST, LOW);
  delay(50);
  digitalWrite(RFID_RST, HIGH);
  delay(50);
}

byte readRfidVersion() {
  return mfrc522.PCD_ReadRegister(MFRC522::VersionReg);
}

void printVersionHelp(byte ver) {
  Serial.printf("Version register : 0x%02X\n", ver);
  if (ver == 0x91 || ver == 0x92 || ver == 0x88) {
    Serial.println("Status           : OK — MFRC522 responding");
    rfidReady = true;
  } else if (ver == 0x00) {
    Serial.println("Status           : FAIL — check MISO (19), 3.3V, GND");
    rfidReady = false;
  } else if (ver == 0xFF) {
    Serial.println("Status           : FAIL — check MOSI (23), SCK (18), SS (21), or 5V damage");
    rfidReady = false;
  } else {
    Serial.println("Status           : UNEXPECTED — recheck jumper wires");
    rfidReady = false;
  }
}

void initTft() {
  pinMode(TFT_CS, OUTPUT);
  digitalWrite(TFT_CS, HIGH);
  tft.begin();
  tft.setRotation(3);
  tftReady = true;

  beginTftSpi();
  tft.fillScreen(ILI9341_BLACK);
  tft.setTextSize(3);
  tft.setTextColor(ILI9341_YELLOW);
  tft.setCursor(16, 55);
  tft.print("BOOTING...");
  tft.setTextSize(2);
  tft.setTextColor(ILI9341_WHITE);
  tft.setCursor(16, 98);
  tft.print(fitText("RM: " + ROOM_NO, 24));
  tft.setCursor(16, 126);
  tft.print("Init RFID & Wi-Fi");
  endTftSpi();
}

bool initRfid() {
  serialHeader("RFID INIT");
  pinMode(RFID_SS, OUTPUT);
  digitalWrite(RFID_SS, HIGH);
  hardResetRfid();

  SPI.begin(SPI_SCK, SPI_MISO, SPI_MOSI, RFID_SS);
  SPI.setFrequency(1000000);
  SPI.setDataMode(SPI_MODE0);

  mfrc522.PCD_Init();
  mfrc522.PCD_AntennaOn();
  mfrc522.PCD_SetAntennaGain(mfrc522.RxGain_max);
  delay(10);

  byte ver = readRfidVersion();
  printVersionHelp(ver);

  if (rfidReady) {
    Serial.print("Self-test        : ");
    if (mfrc522.PCD_PerformSelfTest()) {
      Serial.println("passed");
      mfrc522.PCD_Init();
      mfrc522.PCD_AntennaOn();
    } else {
      Serial.println("failed");
      rfidReady = false;
    }
  }

  serialRule();
  if (rfidReady) {
    setLed(PIN_LED_RED, false);
    pulseLed(PIN_LED_GREEN, 2, 140, 90);
    beep(1, 100, 60, 2200);
  } else {
    setLed(PIN_LED_GREEN, false);
    setLed(PIN_LED_RED, true);
    drawScanScreen("RFID ERROR", "Check SPI / 3.3V Wire", "See Serial Monitor", getFormattedTimestamp(), ILI9341_RED);
    beep(3, 150, 100, 1200);
  }
  return rfidReady;
}

void heartbeat() {
  if (millis() - lastHeartbeatMs < 25000) return;
  lastHeartbeatMs = millis();
  if (!timeSynced && WiFi.status() == WL_CONNECTED) syncTimeNTP(3000);

  int studentsInside = getStudentsInsideCount();
  int teachersInside = getTeachersInsideCount();

  Serial.printf("[heartbeat] Room:%s | Students:%d | Teachers:%d | RFID:%s | WiFi:%s | Time:%s | Door:%s | Scans:%lu\n",
                ROOM_NO.c_str(),
                studentsInside,
                teachersInside,
                rfidReady ? "OK" : "OFF",
                WiFi.status() == WL_CONNECTED ? "OK" : "OFF",
                getFormattedTimestamp().c_str(),
                doorIsOpen ? "OPEN" : "CLOSED",
                scanCount);

  if (rfidReady && !showingScanScreen) {
    drawReadyScreen("Waiting for card...");
  }
}

void setup() {
  Serial.begin(115200);
  delay(1200);

  pinMode(PIN_LED_GREEN, OUTPUT);
  pinMode(PIN_LED_RED, OUTPUT);
  pinMode(PIN_BUZZER, OUTPUT);
  setLed(PIN_LED_GREEN, false);
  setLed(PIN_LED_RED, false);
  digitalWrite(PIN_BUZZER, LOW);

  ledcAttach(PIN_SERVO, SERVO_FREQ_HZ, SERVO_RES_BITS);
  closeDoor();

  pulseLed(PIN_LED_GREEN, 1, 130, 80);
  pulseLed(PIN_LED_RED, 1, 130, 80);

  serialHeader("SCHOOL ATTENDANCE + AUTO-DOOR + ILI9341 TFT");
  SPI.begin(SPI_SCK, SPI_MISO, SPI_MOSI, RFID_SS);
  initTft();
  initRfid();
  connectWiFi();

  if (rfidReady) {
    showingScanScreen = false;
    drawReadyScreen("Waiting for card...");
  }
  printHelp();
}

void loop() {
  pollSerial();
  updateTimersAndScreens();
  heartbeat();

  if (!rfidReady) return;

  digitalWrite(TFT_CS, HIGH);
  SPI.setFrequency(1000000);

  if (!mfrc522.PICC_IsNewCardPresent()) return;
  if (!mfrc522.PICC_ReadCardSerial()) return;

  String uid = uidToString();
  unsigned long nowMs = millis();

  if (uid.length() > 0 && uid == lastUid && (nowMs - lastSameUidMs < SCAN_COOLDOWN_MS)) {
    releaseCard();
    return;
  }

  lastUid = uid;
  lastSameUidMs = nowMs;
  scanCount++;

  if (!timeSynced && WiFi.status() == WL_CONNECTED) {
    syncTimeNTP(3000);
  }
  String timestampStr = getFormattedTimestamp();

  // 1. Check local RAM cache first
  int foundIdx = -1;
  for (int i = 0; i < rosterCount; i++) {
    if (roster[i].uid == uid) {
      foundIdx = i;
      break;
    }
  }

  // 2. If not cached locally, query Supabase `students` table by `rfid_uid`
  if (foundIdx < 0) {
    foundIdx = lookupStudentInSupabase(uid);
  }

  String personId      = "UNREG-" + uid.substring(0, min(6, (int)uid.length()));
  String name          = "Unregistered Card";
  String sectionOrRole = "N/A";
  String status        = "UNREGISTERED";
  bool   registered    = false;

  if (foundIdx >= 0) {
    roster[foundIdx].isInside = !roster[foundIdx].isInside;
    personId      = roster[foundIdx].personId;
    name          = roster[foundIdx].name;
    sectionOrRole = roster[foundIdx].sectionOrRole;
    status        = roster[foundIdx].isInside ? "TIME_IN" : "TIME_OUT";
    registered    = true;

    openDoor();
    drawScanScreen(status,
                   name,
                   personId + " | " + sectionOrRole,
                   timestampStr,
                   status == "TIME_IN" ? ILI9341_GREEN : ILI9341_YELLOW);
    pulseLed(PIN_LED_GREEN, status == "TIME_IN" ? 1 : 2, 130, 60);
    beep(status == "TIME_IN" ? 1 : 2, 75, 55, status == "TIME_IN" ? 2200 : 1800);
  } else {
    drawScanScreen("UNREGISTERED",
                   "UID: " + uid,
                   "Not in Supabase",
                   timestampStr,
                   ILI9341_RED);
    pulseLed(PIN_LED_RED, 2, 140, 70);
    beep(3, 90, 60, 1200);
  }

  int studentsInside = getStudentsInsideCount();
  int teachersInside = getTeachersInsideCount();

  serialHeader("ATTENDANCE EVENT");
  Serial.printf("Scan #%lu | Room: %s | %s | UID: %s | %s\n",
                scanCount, ROOM_NO.c_str(), timestampStr.c_str(), uid.c_str(), status.c_str());
  Serial.printf("Person  : %s (%s) — %s\n", name.c_str(), personId.c_str(), sectionOrRole.c_str());
  Serial.printf("Inside  : Students = %d | Teachers = %d\n", studentsInside, teachersInside);

  if (!registered) {
    Serial.printf("Register via Serial: ADD %s|<ID_NUMBER>|<NAME>|<SECTION_OR_ROLE>\n", uid.c_str());
    Serial.println("Supabase : SKIPPED (card is UNREGISTERED)");
  } else if (status == "TIME_IN") {
    bool synced = postAttendanceToSupabase(personId,
                                           sectionOrRole,
                                           getSqlDateString(),
                                           getSqlTimeString(),
                                           "Present");
    Serial.println(synced ? "Supabase (TIME_IN) : SAVED" : "Supabase (TIME_IN) : NOT SAVED");
  } else {
    bool synced = patchTimeOutInSupabase(personId,
                                         getSqlDateString(),
                                         getSqlTimeString());
    Serial.println(synced ? "Supabase (TIME_OUT) : SAVED" : "Supabase (TIME_OUT) : NOT SAVED");
  }

  serialRule();
  Serial.println();

  releaseCard();
  updateTimersAndScreens();
}