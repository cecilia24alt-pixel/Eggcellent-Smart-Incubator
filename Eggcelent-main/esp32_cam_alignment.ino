#include <WiFi.h>
#include "esp_camera.h"
#include <HTTPClient.h>
#include <NetworkClientSecure.h>
#include <ArduinoJson.h>

const char* ssid = "Titus 3:5-7";
const char* password = "toGodbetheglory";

const char* supabaseUrl = "https://gjfwrphhhgodjhtgwmum.supabase.co";
const char* supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdqZndycGhoaGdvZGpodGd3bXVtIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1Njg4OTIzMSwiZXhwIjoyMDcyNDY1MjMxfQ.5P4Q6aE1_O7CkTPTmOORJRObVhBNnqdBaNeuxhURMlY";
const char* bucketName = "photos";
const char* photoFileName = "prototype_1.jpg";

const char* aiApiUrl = "https://master-ai-api.vercel.app/api/callback";

const char* firebaseDbUrl = "https://smartled-1460f-default-rtdb.firebaseio.com";
const char* deviceId = "prototype_1";

#define PWDN_GPIO_NUM     -1
#define RESET_GPIO_NUM    -1
#define XCLK_GPIO_NUM     15
#define SIOD_GPIO_NUM     4
#define SIOC_GPIO_NUM     5
#define Y9_GPIO_NUM       16
#define Y8_GPIO_NUM       17
#define Y7_GPIO_NUM       18
#define Y6_GPIO_NUM       12
#define Y5_GPIO_NUM       10
#define Y4_GPIO_NUM       8
#define Y3_GPIO_NUM       9
#define Y2_GPIO_NUM       11
#define VSYNC_GPIO_NUM    6
#define HREF_GPIO_NUM     7
#define PCLK_GPIO_NUM     13

unsigned long lastCaptureTime = 0;
int currentIntervalMinutes = 0;

#define HARDWARE_BUTTON_PIN 0
unsigned long lastDebounceTime = 0;
bool lastButtonState = HIGH;

void initCamera() {
  camera_config_t config = {};
  config.ledc_channel = LEDC_CHANNEL_0;
  config.ledc_timer = LEDC_TIMER_0;
  config.pin_d0 = Y2_GPIO_NUM;
  config.pin_d1 = Y3_GPIO_NUM;
  config.pin_d2 = Y4_GPIO_NUM;
  config.pin_d3 = Y5_GPIO_NUM;
  config.pin_d4 = Y6_GPIO_NUM;
  config.pin_d5 = Y7_GPIO_NUM;
  config.pin_d6 = Y8_GPIO_NUM;
  config.pin_d7 = Y9_GPIO_NUM;
  config.pin_xclk = XCLK_GPIO_NUM;
  config.pin_pclk = PCLK_GPIO_NUM;
  config.pin_vsync = VSYNC_GPIO_NUM;
  config.pin_href = HREF_GPIO_NUM;
  config.pin_sscb_sda = SIOD_GPIO_NUM;
  config.pin_sscb_scl = SIOC_GPIO_NUM;
  config.pin_pwdn = PWDN_GPIO_NUM;
  config.pin_reset = RESET_GPIO_NUM;

  config.xclk_freq_hz = 10000000;
  config.pixel_format = PIXFORMAT_JPEG;
  config.frame_size = FRAMESIZE_VGA;
  config.jpeg_quality = 10;
  config.fb_count = 2;

  if (psramFound()) {
    config.fb_location = CAMERA_FB_IN_PSRAM;
  }

  if (esp_camera_init(&config) != ESP_OK) {
    Serial.println("❌ Camera init failed");
    while (1) delay(1000);
  }
  Serial.println("✅ Camera initialized");
}

camera_fb_t* takeFreshPhoto() {
  Serial.println("Flushing old frames...");
  for (int i = 0; i < 6; i++) {
    camera_fb_t *temp = esp_camera_fb_get();
    if (temp) esp_camera_fb_return(temp);
    delay(70);
  }
  delay(300);

  Serial.println("Capturing new frame...");
  camera_fb_t *fb = esp_camera_fb_get();
  if (!fb || fb->len == 0) {
    Serial.println("❌ Camera capture failed");
    if (fb) esp_camera_fb_return(fb);
    return NULL;
  }
  Serial.printf("📸 Captured: %d bytes\n", fb->len);
  return fb;
}

bool uploadToSupabase(camera_fb_t *fb, int maxRetries = 3) {
  if (!fb || fb->len == 0) return false;

  for (int attempt = 1; attempt <= maxRetries; attempt++) {
    Serial.printf("📤 Upload attempt %d/%d...\n", attempt, maxRetries);

    HTTPClient http;
    String url = String(supabaseUrl) + "/storage/v1/object/" + bucketName + "/" + photoFileName;
    
    http.begin(url);
    http.addHeader("Content-Type", "image/jpeg");
    http.addHeader("Authorization", "Bearer " + String(supabaseKey));
    http.addHeader("apikey", supabaseKey);
    http.addHeader("x-upsert", "true");

    int httpCode = http.POST(fb->buf, fb->len);
    http.end();

    if (httpCode == 200 || httpCode == 201) {
      Serial.println("✅ Image uploaded to Supabase");
      return true;
    }

    Serial.printf("❌ Upload failed (code: %d)\n", httpCode);
    if (attempt < maxRetries) delay(2000);
  }
  return false;
}

void logToFirebase(bool chickDetected, int chickCounts) {
  Serial.println("📝 Logging event to Firebase...");
  
  HTTPClient http;
  String url = String(firebaseDbUrl) + "/cameraLogs/" + String(deviceId) + ".json";
  http.begin(url);
  http.addHeader("Content-Type", "application/json");

  String imageUrl = String(supabaseUrl) + "/storage/v1/object/public/" + String(bucketName) + "/" + String(photoFileName);
  
  StaticJsonDocument<512> doc;
  doc["imageUrl"] = imageUrl;
  doc["eventType"] = "AI Scan";
  doc["chickDetected"] = chickDetected;
  doc["chickCount"] = chickCounts;
  
  JsonObject timestamp = doc.createNestedObject("timestamp");
  timestamp[".sv"] = "timestamp";

  String payload;
  serializeJson(doc, payload);

  int httpCode = http.POST(payload);
  if (httpCode == 200) {
    Serial.println("✅ Logged successfully");
  } else {
    Serial.printf("❌ Firebase Log Error: %d\n", httpCode);
  }
  http.end();
}

void setCameraRequestFlag(bool state) {
  HTTPClient http;
  String url = String(firebaseDbUrl) + "/incubators/" + String(deviceId) + ".json";
  http.begin(url);
  http.addHeader("Content-Type", "application/json");
  String payload = state ? "{\"cameraRequest\":true}" : "{\"cameraRequest\":false}";
  http.PATCH(payload);
  http.end();
}

void analyzeAndLog() {
  Serial.println("\n🤖 Sending to AI for analysis...");

  NetworkClientSecure client;
  client.setInsecure();
  client.setTimeout(20000);

  HTTPClient http;
  http.setTimeout(20000);
  http.begin(client, aiApiUrl);
  http.addHeader("Content-Type", "application/json");

  String imageUrl = String(supabaseUrl) + "/storage/v1/object/public/" + String(bucketName) + "/" + String(photoFileName);

  StaticJsonDocument<512> doc;
  doc["prompt"] = "is there a chick in the picture?";
  doc["imageUrl"] = imageUrl;
  doc["jsonMode"] = true;

  String requestBody;
  serializeJson(doc, requestBody);

  int httpCode = http.POST(requestBody);

  bool chickDetected = false;
  int chickCounts = 0;

  if (httpCode > 0) {
    String payload = http.getString();
    Serial.printf("✅ AI Response Code: %d\n", httpCode);
    
    StaticJsonDocument<1024> respDoc;
    if (deserializeJson(respDoc, payload) == DeserializationError::Ok) {
      chickDetected = respDoc["response"]["chick"] | false;
      chickCounts = respDoc["response"]["chickCounts"] | 0;

      Serial.println("\n--- AI ANALYSIS RESULT ---");
      Serial.printf("Chick : %s\n", chickDetected ? "PRESENT ✅" : "NOT PRESENT ❌");
      Serial.printf("Chick Counts: %d\n", chickCounts);
      Serial.println("-------------------------");
    } else {
      Serial.println("❌ Failed to parse JSON response");
    }
  } else {
    Serial.printf("❌ AI API Failed with code: %d\n", httpCode);
    Serial.println("Error: " + http.errorToString(httpCode));
  }

  http.end();

  logToFirebase(chickDetected, chickCounts);
}

void checkFirebaseConfig(bool &shouldCapture) {
  HTTPClient http;
  String url = String(firebaseDbUrl) + "/incubators/" + String(deviceId) + ".json";
  http.begin(url);
  
  int httpCode = http.GET();
  if (httpCode == 200) {
    String payload = http.getString();
    StaticJsonDocument<1024> doc;
    if (deserializeJson(doc, payload) == DeserializationError::Ok) {
      bool cameraRequest = doc["cameraRequest"] | false;
      int intervalParam = doc["captureIntervalMinutes"] | 0;
      
      currentIntervalMinutes = intervalParam;
      
      if (cameraRequest) {
        Serial.println("⚡ Web Camera Request Triggered!");
        shouldCapture = true;
      }
    }
  }
  http.end();
}

void setup() {
  Serial.begin(115200);
  delay(2000);

  Serial.println("\n=== ESP32-CAM AI Monitor (Synced with AI Studio) ===");

  WiFi.begin(ssid, password);
  Serial.print("Connecting to WiFi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\n✅ WiFi Connected");
  
  pinMode(HARDWARE_BUTTON_PIN, INPUT_PULLUP);
  
  initCamera();
}

void loop() {
  bool shouldCapture = false;

  bool currentButtonState = digitalRead(HARDWARE_BUTTON_PIN);
  if (currentButtonState != lastButtonState) {
    lastDebounceTime = millis();
  }
  if ((millis() - lastDebounceTime) > 50) {
    if (currentButtonState == LOW) {
      Serial.println("🔘 Hardware Button Pressed!");
      shouldCapture = true;
      while(digitalRead(HARDWARE_BUTTON_PIN) == LOW) { delay(10); } 
    }
  }
  lastButtonState = currentButtonState;

  if (Serial.available()) {
    String cmd = Serial.readStringUntil('\n');
    cmd.trim();
    if (cmd == "snap") {
      shouldCapture = true;
    }
  }

  static unsigned long lastPollTime = 0;
  if (millis() - lastPollTime > 10000) {
    checkFirebaseConfig(shouldCapture);
    lastPollTime = millis();
  }

  if (currentIntervalMinutes > 0) {
    unsigned long intervalMs = currentIntervalMinutes * 60000UL;
    if (millis() - lastCaptureTime > intervalMs) {
      Serial.println("⏳ Scheduled Capture triggered.");
      shouldCapture = true;
    }
  }

  if (shouldCapture) {
    Serial.println("\n=== Starting Image Output & AI Analysis ===");
    setCameraRequestFlag(true);

    camera_fb_t *fb = takeFreshPhoto();
    if (fb) {
      bool uploaded = uploadToSupabase(fb, 3);
      esp_camera_fb_return(fb);

      if (uploaded) {
        delay(1000);
        analyzeAndLog();
      }
    }

    lastCaptureTime = millis();
    setCameraRequestFlag(false);
    
    Serial.println("=== Cycle Completed ===\n");
  }

  delay(100);
}
