/**
 * Console helper - prints useful info when app starts
 */

export function printWelcomeMessage() {
  const style1 = 'color: #3b82f6; font-size: 18px; font-weight: bold;';
  const style2 = 'color: #6366f1; font-size: 14px;';
  const style3 = 'color: #8b5cf6; font-size: 12px;';
  const style4 = 'color: #666; font-size: 11px;';

  console.log('%c🎓 AttendCo - BLE Attendance System', style1);
  console.log('%cWeb Demo v2.0 - Enhanced Edition', style2);
  console.log('\n%c✨ NEW FEATURES:', style3);
  console.log('%c• Admin Dashboard with Analytics', style4);
  console.log('%c• Student Statistics & Charts', style4);
  console.log('%c• Session History for Instructors', style4);
  console.log('%c• Dark Mode Support', style4);
  console.log('%c• Smart Notifications System', style4);
  console.log('%c• CSV Export Functionality', style4);
  console.log('%c• Enhanced Design & Animations', style4);
  console.log('\n%c📚 Quick Start:', style3);
  console.log('%c1. Open two browser windows', style4);
  console.log('%c2. Login as instructor in one, student in other', style4);
  console.log('%c3. Start session (instructor) → Check in (student)', style4);
  console.log('\n%c🧪 Crypto Tests:', style3);
  console.log('%cRun: runCryptoTests()', style4);
  console.log('\n%c📖 Documentation:', style3);
  console.log('%c• NEW_FEATURES.md - New feature guide ⭐', style4);
  console.log('%c• ENHANCEMENT_SUMMARY.md - Changes overview', style4);
  console.log('%c• GETTING_STARTED.md - Quick start guide', style4);
  console.log('%c• TESTING_GUIDE.md - Test scenarios', style4);
  console.log('%c• README.md - Technical docs', style4);
  console.log('\n%c🔐 Security Features:', style3);
  console.log('%c✓ HMAC-SHA256 encryption', style4);
  console.log('%c✓ Rotating EIDs (every 10s)', style4);
  console.log('%c✓ Rotating passcodes (every 60s)', style4);
  console.log('%c✓ Two-way BLE verification', style4);
  console.log('%c✓ Offline-first architecture', style4);
  console.log('\n%c💡 Demo Accounts:', style3);
  console.log('%c• admin@university.edu / demo 👑 NEW', style4);
  console.log('%c• instructor@university.edu / demo', style4);
  console.log('%c• student@university.edu / demo', style4);
  console.log('\n%c🎨 Try These:', style3);
  console.log('%c• Toggle Dark Mode in Settings', style4);
  console.log('%c• View Admin Dashboard (admin role)', style4);
  console.log('%c• Check Student Statistics (stats button)', style4);
  console.log('%c• Review Session History (instructor)', style4);
  console.log('%c• Export data to CSV', style4);
  console.log('\n%c🚀 Enjoy the enhanced AttendCo!', style2);
  console.log('\n');
}

// Auto-run on import
if (typeof window !== 'undefined') {
  // Run after a short delay to ensure console is ready
  setTimeout(printWelcomeMessage, 100);
}
