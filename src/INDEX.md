# 📚 AttendCo Documentation Index

Welcome to AttendCo! This index will help you find the right documentation for your needs.

## 🚀 Getting Started

### New User? Start Here!

1. **[GETTING_STARTED.md](GETTING_STARTED.md)** ⭐ **START HERE**
   - 2-minute quick start guide
   - How to test with two browser windows
   - Demo account credentials
   - Step-by-step walkthrough
   - **Best for:** First-time users who want to see it working immediately

2. **[PROJECT_SUMMARY.md](PROJECT_SUMMARY.md)**
   - High-level overview of what this is
   - Key highlights and features
   - Architecture diagram
   - Use cases and learning outcomes
   - **Best for:** Understanding what this project is about

## 🧪 Testing & Validation

3. **[TESTING_GUIDE.md](TESTING_GUIDE.md)**
   - 10 detailed test scenarios
   - Step-by-step test instructions
   - Edge cases to verify
   - Performance benchmarks
   - Debug tools and commands
   - **Best for:** Thoroughly testing all features

## 📖 Technical Documentation

4. **[README.md](README.md)**
   - Complete technical documentation
   - Security model explanation
   - BLE protocol details
   - API contract specification
   - Implementation details
   - Browser compatibility
   - **Best for:** Developers wanting deep technical understanding

5. **[FEATURES.md](FEATURES.md)**
   - Comprehensive feature list
   - What's implemented vs what needs work
   - Security properties
   - Configuration options
   - Production readiness assessment
   - **Best for:** Understanding scope and capabilities

## 🗂️ Quick Reference by Role

### 👨‍🎓 For Students
- Quick Start: [GETTING_STARTED.md](GETTING_STARTED.md) - Steps 1-4
- How to check in: [TESTING_GUIDE.md](TESTING_GUIDE.md) - Scenario 1
- Troubleshooting: [TESTING_GUIDE.md](TESTING_GUIDE.md) - Common Issues

### 👨‍🏫 For Instructors  
- Quick Start: [GETTING_STARTED.md](GETTING_STARTED.md) - Steps 1-3, 5
- Session management: [TESTING_GUIDE.md](TESTING_GUIDE.md) - Scenario 9
- Understanding stats: [README.md](README.md) - Instructor Features

### 👨‍💻 For Developers
- Architecture: [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) - Architecture section
- Crypto implementation: [README.md](README.md) - Security Model
- Code structure: [FEATURES.md](FEATURES.md) - Code Structure
- API contract: [README.md](README.md) - API Contract

### 🔒 For Security Researchers
- Threat model: [README.md](README.md) - Anti-Cheating Measures
- Crypto protocol: [README.md](README.md) - Cryptography
- Attack vectors: [FEATURES.md](FEATURES.md) - Security Properties
- Test scenarios: [TESTING_GUIDE.md](TESTING_GUIDE.md) - All scenarios

### 🎓 For Educators
- Educational value: [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) - What You Learn
- Teaching guide: [FEATURES.md](FEATURES.md) - Educational Value
- Demo instructions: [GETTING_STARTED.md](GETTING_STARTED.md) - All sections

## 📋 Quick Links by Topic

### Authentication & Login
- Demo accounts: [GETTING_STARTED.md](GETTING_STARTED.md) - Step 2
- Device binding: [README.md](README.md) - Device Binding
- Role-based routing: [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) - Architecture

### BLE & Proximity
- How BLE simulation works: [README.md](README.md) - BLE Specifics
- RSSI thresholds: [FEATURES.md](FEATURES.md) - Configuration
- Testing signal strength: [TESTING_GUIDE.md](TESTING_GUIDE.md) - Scenario 6

### Cryptography
- EID generation: [README.md](README.md) - Ephemeral ID (EID)
- Student proof: [README.md](README.md) - Student Proof
- Passcode rotation: [README.md](README.md) - Passcode Rotation
- Running crypto tests: [TESTING_GUIDE.md](TESTING_GUIDE.md) - Debug Tools

### Offline Mode
- How offline works: [README.md](README.md) - Offline-first Requirements
- Testing offline: [GETTING_STARTED.md](GETTING_STARTED.md) - Offline Mode
- Sync status: [FEATURES.md](FEATURES.md) - Offline-First Architecture

### UI & Components
- Student interface: [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) - Components
- Instructor interface: [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) - Components
- Tutorial system: [TESTING_GUIDE.md](TESTING_GUIDE.md) - Scenario 10

## 🎯 Common Tasks

### "I want to see it working ASAP"
→ [GETTING_STARTED.md](GETTING_STARTED.md) (2 minutes)

### "I want to test all features"
→ [TESTING_GUIDE.md](TESTING_GUIDE.md) (30 minutes)

### "I want to understand the security"
→ [README.md](README.md) - Security Model section

### "I want to modify the code"
→ [FEATURES.md](FEATURES.md) - Code Structure + Configuration

### "I want to deploy this for real"
→ [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) - From Web to Native

### "I'm getting errors"
→ [TESTING_GUIDE.md](TESTING_GUIDE.md) - Common Issues section

### "I want to learn from this code"
→ [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) - What You Learn

## 📂 File Structure Reference

```
/
├── INDEX.md                    ← You are here
├── PROJECT_SUMMARY.md          ← Overview & architecture
├── GETTING_STARTED.md          ← Quick start guide ⭐
├── TESTING_GUIDE.md            ← Test scenarios
├── README.md                   ← Technical docs
├── FEATURES.md                 ← Feature list
├── App.tsx                     ← Main entry point
├── lib/
│   ├── crypto.ts              ← Cryptography implementation
│   ├── crypto.test.ts         ← Crypto unit tests
│   ├── ble-simulator.ts       ← BLE simulation
│   ├── storage.ts             ← Offline storage
│   ├── api.ts                 ← Mock API client
│   └── console-helper.ts      ← Startup message
├── contexts/
│   └── AuthContext.tsx        ← Auth state management
├── components/
│   ├── auth/
│   │   └── LoginScreen.tsx    ← Login UI
│   ├── student/
│   │   ├── StudentHome.tsx    ← Student home
│   │   ├── CheckInScreen.tsx  ← Check-in flow
│   │   └── AttendanceHistory.tsx ← History view
│   ├── instructor/
│   │   ├── InstructorHome.tsx ← Instructor home
│   │   └── LiveSession.tsx    ← Live session mgmt
│   ├── QuickStartDialog.tsx   ← Tutorial
│   ├── SyncStatus.tsx         ← Sync indicator
│   └── ui/                    ← UI components (30+)
└── styles/
    └── globals.css            ← Tailwind styles
```

## 🔑 Key Concepts Explained

### Ephemeral ID (EID)
- **Where:** [README.md](README.md) - Ephemeral ID section
- **Testing:** [TESTING_GUIDE.md](TESTING_GUIDE.md) - Scenario 3
- **Code:** `/lib/crypto.ts` - `generateEID()` function

### Student Proof
- **Where:** [README.md](README.md) - Student Proof section  
- **Testing:** [TESTING_GUIDE.md](TESTING_GUIDE.md) - Scenario 1
- **Code:** `/lib/crypto.ts` - `generateStudentProof()` function

### RSSI (Signal Strength)
- **Where:** [README.md](README.md) - RSSI Verification section
- **Testing:** [TESTING_GUIDE.md](TESTING_GUIDE.md) - Scenario 6
- **Code:** `/lib/ble-simulator.ts` - `simulateRSSI()` method

### Offline Queue
- **Where:** [README.md](README.md) - Offline-first Requirements
- **Testing:** [TESTING_GUIDE.md](TESTING_GUIDE.md) - Scenario 2
- **Code:** `/lib/storage.ts` + `/lib/api.ts`

## 💡 Tips for Different Learning Styles

### Visual Learners
1. Start with [GETTING_STARTED.md](GETTING_STARTED.md)
2. Open two windows and follow along
3. Watch the EID and passcode rotate in real-time
4. Observe the state transitions in check-in flow

### Reading Learners  
1. Read [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) for overview
2. Deep dive into [README.md](README.md) for details
3. Review [FEATURES.md](FEATURES.md) for completeness
4. Study code comments in `/lib/crypto.ts`

### Hands-On Learners
1. Skim [GETTING_STARTED.md](GETTING_STARTED.md)
2. Jump straight to testing
3. Try all scenarios in [TESTING_GUIDE.md](TESTING_GUIDE.md)
4. Break things and fix them
5. Modify code and see what happens

### Systematic Learners
1. [INDEX.md](INDEX.md) - Understand structure (you are here)
2. [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) - High-level overview
3. [GETTING_STARTED.md](GETTING_STARTED.md) - Hands-on intro
4. [README.md](README.md) - Detailed technical specs
5. [FEATURES.md](FEATURES.md) - Complete feature inventory
6. [TESTING_GUIDE.md](TESTING_GUIDE.md) - Validation scenarios

## 🎓 Recommended Reading Order

### For First-Time Users
1. [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) (5 min read)
2. [GETTING_STARTED.md](GETTING_STARTED.md) (2 min test + 5 min read)
3. [TESTING_GUIDE.md](TESTING_GUIDE.md) - Scenario 1 (5 min)
4. Explore other scenarios as interested

### For Developers
1. [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) - Architecture (10 min)
2. [README.md](README.md) - Security Model (15 min)
3. [FEATURES.md](FEATURES.md) - Code Structure (10 min)
4. Review actual code in `/lib` and `/components`
5. [TESTING_GUIDE.md](TESTING_GUIDE.md) - All scenarios (30 min)

### For Security Auditors
1. [README.md](README.md) - Security Model (20 min)
2. [FEATURES.md](FEATURES.md) - Security Properties (10 min)
3. `/lib/crypto.ts` - Implementation review
4. [TESTING_GUIDE.md](TESTING_GUIDE.md) - Security test scenarios
5. [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) - Threat analysis

### For Students (Academic)
1. [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) - What You Learn
2. [GETTING_STARTED.md](GETTING_STARTED.md) - Hands-on demo
3. [README.md](README.md) - Full technical details
4. [TESTING_GUIDE.md](TESTING_GUIDE.md) - Validation
5. Code review with focus on patterns learned

## 🆘 Help & Support

### Getting Stuck?
- Check [TESTING_GUIDE.md](TESTING_GUIDE.md) - Common Issues
- Review browser console for error messages
- Check debug panels at bottom of each screen
- Clear localStorage and retry

### Want to Learn More?
- All crypto is in `/lib/crypto.ts` with comments
- BLE simulation in `/lib/ble-simulator.ts`
- UI components in `/components/*`
- Tests in `/lib/crypto.test.ts`

### Found a Bug?
1. Check [TESTING_GUIDE.md](TESTING_GUIDE.md) - Common Issues
2. Review console for errors
3. Test in different browser
4. Check if it's a known limitation in [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md)

## 🌟 Next Steps

After reading the docs:

1. ✅ **Test it** - Follow [GETTING_STARTED.md](GETTING_STARTED.md)
2. ✅ **Understand it** - Read [README.md](README.md)
3. ✅ **Validate it** - Complete [TESTING_GUIDE.md](TESTING_GUIDE.md)
4. ✅ **Modify it** - Change parameters in [FEATURES.md](FEATURES.md)
5. ✅ **Learn from it** - Study patterns in [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md)
6. ✅ **Build with it** - Use as reference for your own projects

---

**Ready to start?** → [GETTING_STARTED.md](GETTING_STARTED.md) ⭐

**Questions about security?** → [README.md](README.md) - Security Model

**Want to test everything?** → [TESTING_GUIDE.md](TESTING_GUIDE.md)

**Need an overview?** → [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md)

**Happy Exploring! 🚀**
