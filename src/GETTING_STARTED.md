# Getting Started with AttendCo

## 🚀 Quick Start (2 Minutes)

### Step 1: Open Two Browser Windows
1. Open this application in **two separate browser windows** (or tabs)
2. Position them side-by-side to see both at once

### Step 2: Login with Demo Accounts

**Window 1 - Instructor:**
- Click "Instructor Account" button on login screen
- Or manually enter: `instructor@university.edu` / `demo`

**Window 2 - Student:**
- Click "Student Account" button on login screen
- Or manually enter: `student@university.edu` / `demo`

### Step 3: Start a Session (Instructor Window)
1. You'll see today's classes listed
2. Click **"Start Attendance Session"** on any class
3. You'll see:
   - A large **8-character EID** (rotates every 10 seconds)
   - A large **4-digit passcode** (rotates every 60 seconds)
   - Controls for advertising and scanning (both auto-start)

### Step 4: Check In (Student Window)
1. Click **"Check In Now"** on the same class
2. Wait a few seconds - the app will detect the instructor's EID
3. Enter the **4-digit passcode** shown on instructor screen
4. Click **Submit**
5. Wait 20 seconds while your proof is broadcast
6. ✅ Success! Check-in complete

### Step 5: Verify (Instructor Window)
- Switch back to instructor window
- You should see the student's proof appear in "Recent Check-Ins"
- "Unique Students" counter should show **1**
- The proof will be a 10-character code with RSSI signal strength

## 🎯 What Just Happened?

You just simulated a secure, two-way BLE attendance verification:

1. **Instructor broadcasts** ephemeral ID (EID) every 10 seconds
2. **Student scans** for instructor EID (proves instructor is present)
3. **Student enters passcode** (proves student is physically in room)
4. **Student broadcasts** unique proof for 20 seconds
5. **Instructor scans** for student proof (proves student is present)
6. **Server reconciles** both sides to confirm attendance

## 📱 Key Features to Try

### Offline Mode
1. Open DevTools (F12) → Network tab
2. Select "Offline" from throttling dropdown
3. Complete a check-in as student
4. Notice "Queued" status and sync indicator
5. Go back "Online"
6. Check-in automatically syncs!

### Real-Time Updates
- Watch the EID rotate every 10 seconds on instructor screen
- Watch the passcode rotate every 60 seconds
- See live student count increase as students check in
- Monitor signal strength (RSSI) values

### Tutorial System
- First-time users see a 4-step tutorial
- Skip or complete it to proceed
- Won't show again (stored in localStorage)

### Sync Status
- Green badge: Online & synced
- Orange badge: Offline with pending items
- Blue badge: Currently syncing

## 🔐 Security Features in Action

### Rotating EIDs
- Open instructor session
- Watch the 8-character EID change every 10 seconds
- This prevents replay attacks

### Unique Student Proofs
- Each check-in generates a different 10-character proof
- Uses random salt + device secret
- Cannot be predicted or reused

### Signal Strength (RSSI)
- Simulated between -90 and -50 dBm
- Threshold: -85 dBm minimum
- In real deployment, this enforces physical proximity

### Passcode Verification
- 4-digit code must be entered within 60-second window
- Prevents remote/relay attacks
- Instructor announces verbally in class

## 🧪 Advanced Testing

### Test Multiple Students
1. Open 3+ browser windows
2. Login as instructor in one
3. Login as student in the others (same account works for demo)
4. Start session in instructor window
5. Check in from all student windows
6. Watch instructor see all unique proofs

### Test Time Windows
- Classes show different states based on time:
  - **"Starts in X min"** - before class time
  - **"In Progress"** - during class time (check-in enabled)
  - **"Ended"** - after class time

### Test Signal Strength Variations
- RSSI is randomly simulated each scan
- Refresh to see different values
- Values below -85 dBm would reject in production

### Debug Information
- Scroll to bottom of any screen
- Debug info panel shows:
  - Current state
  - EID/Proof values
  - Online status
  - RSSI measurements

## 📊 Understanding the UI

### Student Interface (Blue Theme)
- **Home**: List of today's classes
- **Check-In**: Multi-step flow with status updates
- **History**: Past attendance records
- **Sync Badge**: Shows online/offline/pending status

### Instructor Interface (Purple Theme)
- **Home**: List of today's classes
- **Live Session**: Real-time attendance management
  - EID display (large, high contrast)
  - Passcode display with countdown
  - Advertising/scanning controls
  - Live statistics dashboard
  - Recent check-ins list

## 🔧 Configuration

All timing and threshold values are configurable in source code:

**Crypto Settings** (`/lib/crypto.ts`):
```typescript
EID_INTERVAL = 10 seconds
PASSCODE_INTERVAL = 60 seconds
```

**BLE Settings** (`/lib/ble-simulator.ts`):
```typescript
RSSI_THRESHOLD = -85 dBm
SCAN_INTERVAL = 1000 ms
ADVERTISEMENT_TTL = 30000 ms
```

**Check-In Settings** (`/components/student/CheckInScreen.tsx`):
```typescript
SCAN_TIMEOUT = 30000 ms
ADVERTISING_DURATION = 20000 ms
```

## 💡 Tips & Tricks

### For Best Demo Experience
1. Use separate browser windows, not tabs (easier to see side-by-side)
2. Use fullscreen or split screen view
3. Start instructor session BEFORE student tries to check in
4. Watch both windows simultaneously during check-in

### Troubleshooting

**Student can't find instructor:**
- Ensure instructor has started the session
- Check that advertising is enabled (green badge)
- Try refreshing both windows

**Check-in stuck on "Searching":**
- Make sure instructor EID is being broadcast
- Wait up to 30 seconds (timeout)
- Check debug panel for state information

**Passcode rejected:**
- Passcode rotates every 60 seconds
- Use the CURRENT code from instructor screen
- Must enter exactly 4 digits

**Offline mode not working:**
- Check DevTools Network tab is set correctly
- Look for orange "Offline" badge
- Pending items show count in parentheses

## 📚 Learn More

- **README.md** - Complete technical documentation
- **FEATURES.md** - Detailed feature list and specifications
- **API Contract** - See `/lib/api.ts` for endpoints
- **Crypto Implementation** - See `/lib/crypto.ts` for algorithms
- **BLE Simulation** - See `/lib/ble-simulator.ts` for how it works

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                     React Frontend                       │
├─────────────────────────────────────────────────────────┤
│  Components                                              │
│  ├── Auth (Login)                                       │
│  ├── Student (Home, Check-In, History)                 │
│  └── Instructor (Home, Live Session)                   │
├─────────────────────────────────────────────────────────┤
│  Services                                                │
│  ├── Crypto (HMAC, EID, Proof, Passcode)              │
│  ├── BLE Simulator (Scan/Advertise)                   │
│  ├── Storage (Offline Queue)                          │
│  └── API (Mock Backend)                               │
├─────────────────────────────────────────────────────────┤
│  State Management                                        │
│  ├── Auth Context (User, Device Binding)              │
│  └── Local State (View Management)                    │
└─────────────────────────────────────────────────────────┘
```

## 🎓 Educational Use

This project demonstrates:
- Offline-first web application architecture
- Cryptographic protocol implementation (HMAC-SHA256)
- BLE concepts translated to web APIs
- React hooks and state management
- TypeScript type safety
- Security-first development
- Anti-cheating system design

Perfect for:
- Computer Science students learning about distributed systems
- Security courses studying proximity verification
- Web development courses learning offline-first patterns
- IoT/Mobile courses understanding BLE protocols

## 🌟 Next Steps

After getting familiar with the demo:

1. **Review the crypto tests**: Open `/lib/crypto.test.ts`
2. **Run tests in console**: Type `runCryptoTests()` in browser console
3. **Explore the code**: Start with `/App.tsx` and follow the flow
4. **Modify parameters**: Try changing EID rotation interval
5. **Read the docs**: Check out README.md and FEATURES.md

## ❓ Common Questions

**Q: Can this work with real BLE devices?**
A: The crypto and protocol design is production-ready, but you'd need native mobile apps (Flutter/React Native) for real BLE hardware access.

**Q: How does it work without a real backend?**
A: The API client has mock implementations. In production, you'd implement the endpoints on a real server with database.

**Q: Is the encryption real?**
A: Yes! Uses Web Crypto API with HMAC-SHA256. The cryptographic implementation is production-grade.

**Q: Can students cheat?**
A: In the web demo, yes (same device). But the protocol design prevents cheating with real BLE because:
- RSSI enforces physical proximity
- Two-way verification required
- Time synchronization
- Passcode must be heard verbally

**Q: How scalable is this?**
A: Designed for 120 students per class. The BLE protocol can handle this. The web simulation might slow down with 50+ concurrent tabs.

**Q: What about privacy?**
A: Device secrets never leave the device. Only anonymous proofs are transmitted. No PII in scan logs. Data can be purged after reconciliation.

## 🚀 Ready to Explore!

You now have everything you need to test and understand the AttendCo system. Try the quick start guide above, then dive deeper into the features and code!

**Happy Testing! 🎉**
