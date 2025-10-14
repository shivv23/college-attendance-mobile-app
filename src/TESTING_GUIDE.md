# Testing Guide for AttendCo

## 🧪 Quick Test Scenarios

### Scenario 1: Basic Two-Device Simulation (5 minutes)

**Setup:**
1. Open two browser windows side-by-side
2. Window A: Login as `instructor@university.edu`
3. Window B: Login as `student@university.edu`

**Test Steps:**

**Instructor (Window A):**
1. ✅ See list of 3 classes for today
2. ✅ Click "Start Attendance Session" on "CS 101"
3. ✅ Verify EID appears (8 characters, e.g., "AAAQEAYE")
4. ✅ Verify passcode appears (4 digits, e.g., "1234")
5. ✅ Note that "Advertising" badge shows "Active"
6. ✅ Note that "Scanning" badge shows "Active"

**Student (Window B):**
1. ✅ See the same list of classes
2. ✅ Click "Check In Now" on "CS 101"
3. ✅ See "Searching for instructor..." state
4. ✅ Within 5-10 seconds, see "Instructor Found!" with EID
5. ✅ See signal strength (e.g., "Good (-68 dBm)")
6. ✅ Automatically transition to passcode entry
7. ✅ Enter the 4-digit passcode from instructor window
8. ✅ Click "Submit"
9. ✅ See "Proving Presence..." with progress bar
10. ✅ Wait 20 seconds for completion
11. ✅ See "Check-In Complete!" success state

**Instructor (Window A) - Verification:**
1. ✅ Switch back during step 9 above
2. ✅ See student proof appear in "Recent Check-Ins"
3. ✅ See "Unique Students" counter change from 0 to 1
4. ✅ See RSSI value next to the proof
5. ✅ See total scan count increment

**Expected Result:** ✅ Complete two-way verification with both sides confirming presence

---

### Scenario 2: Offline Mode Testing (3 minutes)

**Setup:**
1. Complete Scenario 1 first
2. End the session and return to student home

**Test Steps:**

1. ✅ Open Browser DevTools (F12)
2. ✅ Go to Network tab
3. ✅ Find throttling dropdown (usually says "No throttling")
4. ✅ Select "Offline"
5. ✅ Notice orange "Offline" badge appears in header
6. ✅ Click "Check In Now" on any class
7. ✅ Complete the check-in flow
8. ✅ See "Check-In Queued!" message
9. ✅ See "You're offline. Check-in saved and will sync automatically"
10. ✅ Go back to home screen
11. ✅ See "Offline (1)" badge showing pending item
12. ✅ Set network back to "Online"
13. ✅ Watch badge change to "Syncing (1)" briefly
14. ✅ Then change to "Online" (green)

**Expected Result:** ✅ Check-in queued locally and auto-synced when online

---

### Scenario 3: EID Rotation Verification (2 minutes)

**Setup:**
1. Login as instructor
2. Start any session

**Test Steps:**

1. ✅ Note the current 8-character EID (e.g., "AAAQEAYE")
2. ✅ Watch the debug panel at bottom showing current timestamp
3. ✅ Wait 10-15 seconds
4. ✅ Observe EID changes to different value
5. ✅ Wait another 10-15 seconds
6. ✅ Observe EID changes again

**Expected Result:** ✅ EID rotates approximately every 10 seconds

---

### Scenario 4: Passcode Rotation Verification (2 minutes)

**Setup:**
1. Login as instructor
2. Start any session

**Test Steps:**

1. ✅ Note the current 4-digit passcode (e.g., "1234")
2. ✅ Note the countdown timer (e.g., "Changes in 45s")
3. ✅ Watch countdown reach 0
4. ✅ Observe passcode changes to new value
5. ✅ Observe countdown resets to 60 seconds

**Expected Result:** ✅ Passcode rotates every 60 seconds with accurate countdown

---

### Scenario 5: Multiple Students (5 minutes)

**Setup:**
1. Open 4 browser windows
2. Window 1: Instructor
3. Windows 2-4: Students (can use same login for demo)

**Test Steps:**

1. ✅ (Window 1) Start session
2. ✅ (Window 2) Check in, note the passcode entry
3. ✅ (Window 1) See first proof appear
4. ✅ (Window 3) Check in simultaneously
5. ✅ (Window 4) Check in simultaneously
6. ✅ (Window 1) See all three unique proofs
7. ✅ (Window 1) Verify "Unique Students" shows 3
8. ✅ (Window 1) See different RSSI values for each

**Expected Result:** ✅ All students detected with unique proofs

---

### Scenario 6: Signal Strength Variation (3 minutes)

**Setup:**
1. Login as instructor, start session
2. Login as student in another window

**Test Steps:**

1. ✅ Check in as student
2. ✅ Note RSSI value when instructor found (e.g., -65 dBm)
3. ✅ Complete check-in
4. ✅ Go back and check in again (or refresh before starting)
5. ✅ Note different RSSI value (simulated randomly)
6. ✅ Check instructor side to see RSSI min/max ranges

**Expected Result:** ✅ RSSI values vary between -90 and -50 dBm

---

### Scenario 7: Time-Based Class Availability (2 minutes)

**Test Steps:**

1. ✅ Login as student
2. ✅ View today's classes
3. ✅ Note which classes show "In Progress" (check-in enabled)
4. ✅ Note which show "Starts in X min" (check-in disabled)
5. ✅ Note which show "Ended" (check-in disabled)
6. ✅ Try clicking "Check In Now" on an active class
7. ✅ Try clicking on inactive class - button should be disabled

**Expected Result:** ✅ Check-in only available during class time

---

### Scenario 8: Attendance History (2 minutes)

**Setup:**
1. Complete at least one check-in (Scenario 1)

**Test Steps:**

1. ✅ From student home, click "History" button
2. ✅ See list of past attendance records
3. ✅ Note status badges (Present/Late/Tentative)
4. ✅ Note dates and times
5. ✅ Note course codes and titles
6. ✅ Click "Back" to return home

**Expected Result:** ✅ Historical records displayed with status

---

### Scenario 9: Session Management (3 minutes)

**Setup:**
1. Login as instructor

**Test Steps:**

1. ✅ Start a session
2. ✅ Toggle "Advertising" off
3. ✅ Note badge changes to "Stopped"
4. ✅ (In student window) Try to check in - should not find instructor
5. ✅ Toggle "Advertising" back on
6. ✅ Toggle "Scanning" off
7. ✅ Note badge changes to "Stopped"
8. ✅ (In student window) Check in - instructor won't see proof
9. ✅ Toggle "Scanning" back on
10. ✅ Try "Sync Now" button
11. ✅ Click "End Session"
12. ✅ Return to home screen

**Expected Result:** ✅ Controls work as expected, session ends cleanly

---

### Scenario 10: Tutorial Flow (2 minutes)

**Setup:**
1. Clear localStorage: DevTools → Application → Storage → Clear Site Data
2. Refresh page

**Test Steps:**

1. ✅ Login as student
2. ✅ See tutorial dialog appear automatically
3. ✅ Note 4 progress bars at top
4. ✅ Read step 1 content
5. ✅ Click "Next"
6. ✅ Progress through all 4 steps
7. ✅ Click "Get Started" on final step
8. ✅ Dialog closes
9. ✅ Logout and login again
10. ✅ Verify tutorial does NOT appear second time

**Expected Result:** ✅ Tutorial shows once, then never again

---

## 🔍 Edge Cases to Test

### Edge Case 1: Rapid Check-Ins
- Check in, immediately go back, check in again
- Should generate different proofs each time

### Edge Case 2: Passcode Timing
- Wait until passcode is about to rotate
- Enter old passcode just as it changes
- System should handle gracefully (may reject in production)

### Edge Case 3: Session Cleanup
- Start session, close browser tab immediately
- Open new tab, login as instructor
- Previous session should not interfere

### Edge Case 4: Concurrent Sessions
- Open two instructor windows
- Start different sessions
- Students should only see the correct session

### Edge Case 5: Network Interruption
- Start check-in while online
- Go offline mid-process
- Should queue and complete when back online

---

## 🐛 Common Issues and Solutions

### Issue: Student can't find instructor
**Solution:**
- Verify instructor has started session
- Check advertising toggle is ON
- Refresh both windows
- Check debug panel for EID values

### Issue: Check-in stuck on "Searching"
**Solution:**
- Wait full 30 seconds for timeout
- Check browser console for errors
- Verify both windows are on same origin
- Clear localStorage and retry

### Issue: Passcode rejected
**Solution:**
- Use CURRENT passcode (watch countdown)
- Passcode must be exactly 4 digits
- Try again with fresh passcode

### Issue: Sync badge shows pending forever
**Solution:**
- Check Network tab in DevTools
- Verify not stuck offline
- Check browser console for errors
- Clear pending items: DevTools → Application → localStorage

### Issue: Tutorial won't go away
**Solution:**
- Complete all 4 steps
- Click "Get Started" or "Skip Tutorial"
- Manually clear: localStorage.removeItem('attendco_*_tutorial_seen')

---

## 📊 Test Results Checklist

After completing all scenarios, verify:

- [ ] Login works for both roles
- [ ] Device binding occurs on first login
- [ ] EID rotates every ~10 seconds
- [ ] Passcode rotates every ~60 seconds
- [ ] Student can detect instructor
- [ ] Student can enter passcode
- [ ] Student proof is broadcast
- [ ] Instructor receives student proof
- [ ] Offline mode queues check-ins
- [ ] Auto-sync works when back online
- [ ] Multiple students create unique proofs
- [ ] RSSI values are displayed
- [ ] Time-based class filtering works
- [ ] History shows past records
- [ ] Controls (advertising/scanning) work
- [ ] Tutorial appears once per role
- [ ] Sync status indicator updates
- [ ] Debug panels show accurate info
- [ ] Session can be started and ended
- [ ] Logout clears data properly

---

## 🎯 Performance Benchmarks

Expected timings:

| Action | Expected Time | Acceptable Range |
|--------|--------------|------------------|
| Login | 500ms | 200ms - 1s |
| Load courses | 400ms | 200ms - 800ms |
| Start session | 300ms | 200ms - 600ms |
| Detect instructor | 5s | 1s - 10s |
| Generate proof | <100ms | 50ms - 200ms |
| Submit check-in | 600ms | 400ms - 1s |
| Load history | 400ms | 200ms - 800ms |
| EID rotation | 10s ±1s | 9s - 11s |
| Passcode rotation | 60s ±2s | 58s - 62s |

---

## 🔧 Debug Tools

### Browser Console Commands

```javascript
// Run crypto tests
runCryptoTests()

// Check localStorage data
Object.keys(localStorage).filter(k => k.startsWith('attendco_'))

// View pending check-ins
JSON.parse(localStorage.getItem('attendco_pending_checkins'))

// View scan entries
JSON.parse(localStorage.getItem('attendco_scan_entries'))

// View device binding
JSON.parse(localStorage.getItem('attendco_device_binding'))

// Clear all data
Object.keys(localStorage).filter(k => k.startsWith('attendco_')).forEach(k => localStorage.removeItem(k))
```

### Debug Panels

Every screen has a debug panel at the bottom showing:
- Current state
- EID/Proof values
- Session IDs
- Online status
- RSSI measurements
- Device IDs

---

## ✅ Test Coverage Summary

- **Unit Tests**: Crypto functions (run `runCryptoTests()`)
- **Integration Tests**: Manual scenarios above
- **Security Tests**: Replay prevention, rotation timing
- **Offline Tests**: Queue and sync behavior
- **UI Tests**: All screens and transitions
- **Error Handling**: Network failures, timeouts

---

## 📝 Reporting Issues

If you find issues during testing:

1. **Note the scenario** that caused the issue
2. **Check browser console** for errors
3. **Check debug panel** for state info
4. **Check localStorage** for data issues
5. **Try in different browser** to isolate
6. **Clear data and retry** to confirm

---

**Happy Testing! 🧪**
