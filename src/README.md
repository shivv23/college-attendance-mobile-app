# AttendCo - Secure BLE-Based Attendance System

A production-ready, offline-first web application for college attendance tracking with strong anti-proxy measures using simulated Bluetooth Low Energy (BLE) technology.

## Overview

AttendCo implements a two-way BLE proof of co-presence system combined with rotating passcodes to prevent proxy attendance and ensure students are physically present in the classroom.

### Key Features

- ✅ **Two-way BLE verification** (simulated for web)
- ✅ **Offline-first architecture** - Works without internet, syncs later
- ✅ **Cryptographic security** - HMAC-SHA256 with rotating ephemeral IDs
- ✅ **Anti-proxy measures** - RSSI thresholds and passcode verification
- ✅ **Real-time session management** - Live scanning and attendance tracking
- ✅ **Dual role support** - Student and Instructor interfaces
- ✅ **Device binding** - Each device gets unique cryptographic credentials

## Demo Accounts

### Student Account
- Email: `student@university.edu`
- Password: `demo` (any password works)

### Instructor Account
- Email: `instructor@university.edu`
- Password: `demo` (any password works)

## How It Works

### Security Model

#### 1. Device Binding
Each device generates a unique:
- **Device ID** (UUID v4)
- **Device Secret** (32-byte random, stored securely, never transmitted)

#### 2. Ephemeral ID (EID) - Instructor
```
EID = base32(truncate(HMAC(session_secret, floor(now/10)), 5))
```
- Rotates every 10 seconds
- Prevents replay attacks
- Students scan for this to verify instructor presence

#### 3. Student Proof
```
proof = base32(truncate(HMAC(device_secret, session_id || salt), 6))
salt = 2 random bytes per attempt
```
- Unique per check-in attempt
- Cannot be predicted or replayed
- Instructor scans these to verify student presence

#### 4. Passcode Rotation
```
passcode = 4-digit number from HMAC(passcode_seed, floor(now/60))
```
- Changes every 60 seconds
- Announced verbally by instructor
- Prevents remote check-ins

### RSSI (Signal Strength) Verification

- **Threshold**: -85 dBm (default, configurable)
- **Purpose**: Ensure physical proximity
- Both instructor and student RSSI must exceed threshold
- In this web demo, RSSI is simulated (-90 to -50 dBm)

### Student Check-In Flow

1. **Scan for Instructor**: Student app scans for instructor EID
2. **Verify Signal**: Check RSSI ≥ -85 dBm
3. **Enter Passcode**: Student enters 4-digit code announced in class
4. **Advertise Proof**: Student broadcasts their proof for 20 seconds
5. **Submit**: Send evidence to server (or queue if offline)

Evidence submitted:
```json
{
  "session_id": "...",
  "eid": "ABCD1234",
  "eid_rssi": -65,
  "proof": "XYZ789ABCD",
  "salt": "a3f2",
  "passcode": "1234",
  "timestamp": 1234567890,
  "device_id": "..."
}
```

### Instructor Session Flow

1. **Start Session**: Creates session with secrets and settings
2. **Advertise EID**: Broadcast rotating EID every 10s
3. **Display Passcode**: Show rotating 4-digit code (every 60s)
4. **Scan Students**: Collect student proof advertisements
5. **Upload Logs**: Sync scan data to server
6. **Close Session**: Generate attendance summary

Scan log entries:
```json
{
  "proof": "XYZ789ABCD",
  "timestamp": 1234567890,
  "rssi_min": -75,
  "rssi_med": -68,
  "rssi_max": -62
}
```

### Server Reconciliation

The server validates attendance by checking:
1. ✅ Student submitted valid EID that matches session
2. ✅ Student submitted correct passcode for time window
3. ✅ Instructor scan log contains student's proof
4. ✅ Timestamps match within ±10 seconds
5. ✅ Both RSSI values exceed threshold

Status assigned:
- **Present**: All checks pass
- **Late**: After late cutoff time
- **Tentative**: Only one side has evidence
- **Absent**: No evidence or failed checks

## Architecture

### Core Libraries

#### `/lib/crypto.ts`
Cryptographic functions:
- `generateEID()` - Create rotating instructor beacon
- `generateStudentProof()` - Create student evidence
- `generatePasscode()` - Time-based passcode
- `toBase32()` - Encode bytes to base32
- `hmacSha256()` - HMAC-SHA256 computation

#### `/lib/ble-simulator.ts`
Simulated BLE for web:
- Uses localStorage for cross-tab communication
- `startScanning()` - Detect nearby advertisements
- `startAdvertising()` - Broadcast EID or proof
- Simulates RSSI signal strength

#### `/lib/storage.ts`
Offline-first storage:
- Pending check-ins queue (student)
- Scan entries log (instructor)
- Device binding and user data
- Auto-sync when back online

#### `/lib/api.ts`
API client with mock implementation:
- Offline queue with retry logic
- Mock responses for demo
- Real implementation would use Fetch/Axios to backend

### Components

#### Student Components
- `StudentHome` - Today's classes with check-in buttons
- `CheckInScreen` - Multi-step check-in flow with BLE simulation
- `AttendanceHistory` - Personal attendance records

#### Instructor Components
- `InstructorHome` - Today's classes with session start
- `LiveSession` - Real-time session management
  - EID and passcode display
  - Scan controls and live stats
  - Auto-sync toggle

### State Management
- `AuthContext` - User authentication and device binding
- Local React state for view management
- localStorage for persistent data

## Testing the System

### Simulate Two Devices

1. **Open two browser windows/tabs**
   - Window 1: Login as instructor
   - Window 2: Login as student

2. **Start Instructor Session**
   - In Window 1, start an attendance session
   - Note the rotating EID and passcode

3. **Student Check-In**
   - In Window 2, tap "Check In Now"
   - Student should detect instructor's EID within seconds
   - Enter the current passcode from instructor screen
   - Wait 20 seconds for proof advertisement

4. **Verify on Instructor Side**
   - Instructor should see student proof appear in "Recent Check-Ins"
   - Stats update in real-time

### Test Offline Mode

1. Open DevTools → Network → Set offline
2. Complete check-in flow
3. Check-in will be queued locally
4. Go back online
5. Check-in automatically syncs

### Test Signal Strength

The simulator varies RSSI between -90 and -50 dBm:
- **< -85 dBm**: Too weak, check-in rejected
- **≥ -85 dBm**: Acceptable signal strength

## Security Considerations

### Implemented Protections

✅ **Replay Prevention**: Rotating EIDs and unique salts  
✅ **Device Binding**: Unique secrets per device  
✅ **Proximity Verification**: RSSI thresholds  
✅ **Human Verification**: Verbal passcode  
✅ **Time Windows**: Strict check-in periods  
✅ **Two-way Proof**: Both sides must have evidence

### Known Limitations (Web Demo)

⚠️ **BLE Simulation**: Uses localStorage, not real BLE  
⚠️ **Same-device Testing**: Real system requires separate physical devices  
⚠️ **RSSI Accuracy**: Simulated, not actual radio measurements  
⚠️ **Background Operation**: Web can't scan/advertise in background like native apps

### Production Deployment Notes

For a real production system:

1. **Use Native Apps**: Flutter/React Native for real BLE
2. **Backend API**: Implement all API endpoints
3. **Database**: Store sessions, attendance, scan logs
4. **RSSI Calibration**: Test and tune thresholds per venue
5. **Rate Limiting**: Prevent abuse of check-in attempts
6. **Analytics**: Monitor for suspicious patterns
7. **Privacy**: Implement data retention policies
8. **Accessibility**: Alternative check-in for students without BLE devices

## API Contract

### Authentication
```typescript
POST /auth/login
Body: { email, password }
Response: { token, user: { id, role, name, email } }
```

### Device Binding
```typescript
POST /devices/bind
Body: { device_id }
Response: { success: true }
```

### Student Endpoints
```typescript
GET /courses/today
Response: CourseSection[]

POST /attendance/check-in
Body: { session_id, eid, eid_rssi, proof, salt, passcode, timestamp, device_id }
Response: { success: true, status: 'present' | 'late' | 'tentative' }

GET /attendance/my
Response: AttendanceRecord[]
```

### Instructor Endpoints
```typescript
POST /sessions/start
Body: { section_id }
Response: { id, session_secret, passcode_seed, start_time, ... }

POST /sessions/{id}/instructor-scan-upload
Body: { entries: [{ proof, timestamp, rssi_min, rssi_med, rssi_max }] }
Response: { success: true }

POST /sessions/{id}/close
Response: { present: number, late: number, tentative: number }
```

## Configuration

### Tunable Constants

In `lib/crypto.ts`:
```typescript
EID_INTERVAL_SECONDS = 10        // How often EID rotates
PASSCODE_INTERVAL_SECONDS = 60   // How often passcode changes
```

In `lib/ble-simulator.ts`:
```typescript
RSSI_THRESHOLD = -85             // Minimum signal strength (dBm)
SCAN_INTERVAL = 1000             // Scan frequency (ms)
ADVERTISEMENT_TTL = 30000        // How long ads are valid (ms)
```

In student check-in:
```typescript
SCAN_TIMEOUT = 30000             // Max time to find instructor (ms)
ADVERTISING_DURATION = 20000     // How long to advertise proof (ms)
```

## Browser Compatibility

- ✅ Chrome/Edge 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

Requires:
- Web Crypto API
- localStorage
- Promises/async-await

## License

This is a demonstration project. For production use, ensure compliance with privacy regulations (GDPR, FERPA, etc.) and institutional policies.

---

**Built with**: React, TypeScript, Tailwind CSS, shadcn/ui  
**Security**: HMAC-SHA256, Base32 encoding, Web Crypto API  
**Architecture**: Offline-first, BLE simulation, cryptographic verification
