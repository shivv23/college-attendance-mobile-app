# 🚀 Backend Quick Start Guide

Get your AttendCo backend running in **15 minutes**!

---

## ⏱️ Step 1: Setup Database (5 min)

### 1.1 Open Supabase Dashboard
- Go to https://app.supabase.com
- Select your project

### 1.2 Run SQL Schema
1. Click **SQL Editor** in sidebar
2. Click **New query**
3. Open `DATABASE_SCHEMA.md` in this project
4. Copy ALL SQL (from top to bottom)
5. Paste into SQL Editor
6. Click **Run** (or Ctrl+Enter)

### 1.3 Verify
Go to **Table Editor** and verify you see 6 tables:
- ✅ users
- ✅ courses  
- ✅ sections
- ✅ enrollments
- ✅ sessions
- ✅ attendance

---

## 👥 Step 2: Create Demo Users (5 min)

### Option A: Use the App (Easiest)

1. Open the app
2. Click **"Create demo account"** on login screen
3. Fill in the form:
   ```
   Name: Dr. Sarah Smith
   Email: instructor@university.edu
   Role: Instructor
   Password: demo123456
   ```
4. Click **Create Account**
5. Repeat for student:
   ```
   Name: John Doe
   Email: student@university.edu
   Role: Student
   Password: demo123456
   ```
6. Repeat for admin:
   ```
   Name: Admin User
   Email: admin@university.edu
   Role: Admin
   Password: demo123456
   ```

### Option B: Supabase Dashboard

1. Go to **Authentication** → **Users**
2. Click **Add user**
3. Enter email and password
4. After creating, run in SQL Editor:

```sql
-- Replace <user-uuid> with the ID from Auth dashboard
INSERT INTO users (id, email, name, role) VALUES
  ('<user-uuid>', 'instructor@university.edu', 'Dr. Smith', 'instructor'),
  ('<user-uuid>', 'student@university.edu', 'John Doe', 'student'),
  ('<user-uuid>', 'admin@university.edu', 'Admin', 'admin');
```

---

## 📚 Step 3: Add Demo Data (5 min)

Run this SQL in **SQL Editor**:

```sql
-- Get instructor ID (copy the result)
SELECT id, email FROM users WHERE role = 'instructor' LIMIT 1;

-- Create courses (replace <instructor-id> with ID from above)
INSERT INTO courses (code, name, description, instructor_id) VALUES
  ('CS101', 'Introduction to Computer Science', 'Programming fundamentals', '<instructor-id>'),
  ('MATH201', 'Calculus II', 'Integral calculus', '<instructor-id>');

-- Get course IDs (copy the results)
SELECT id, code FROM courses;

-- Create sections (replace <cs101-id> and <math201-id>)
INSERT INTO sections (course_id, section_number, schedule, location) VALUES
  ('<cs101-id>', '001', 'MWF 9:00-10:00 AM', 'Building A, Room 101'),
  ('<math201-id>', '001', 'TTh 2:00-3:30 PM', 'Building B, Room 205');

-- Get student ID (copy the result)
SELECT id, email FROM users WHERE role = 'student' LIMIT 1;

-- Get section IDs (copy the results)
SELECT s.id, c.code, s.section_number 
FROM sections s 
JOIN courses c ON s.course_id = c.id;

-- Create enrollments (replace <student-id> and <section-id>)
INSERT INTO enrollments (student_id, section_id) VALUES
  ('<student-id>', '<cs101-section-id>'),
  ('<student-id>', '<math201-section-id>');
```

**Quick Copy-Paste Version** (if you have the UUIDs):
```sql
-- All in one - replace ALL <...> placeholders!
WITH
  ins AS (SELECT id FROM users WHERE role = 'instructor' LIMIT 1),
  stu AS (SELECT id FROM users WHERE role = 'student' LIMIT 1),
  cs AS (
    INSERT INTO courses (code, name, description, instructor_id)
    SELECT 'CS101', 'Intro to CS', 'Programming', id FROM ins
    RETURNING id
  ),
  math AS (
    INSERT INTO courses (code, name, description, instructor_id)
    SELECT 'MATH201', 'Calculus II', 'Integral calculus', id FROM ins
    RETURNING id
  ),
  sec1 AS (
    INSERT INTO sections (course_id, section_number, schedule, location)
    SELECT id, '001', 'MWF 9:00-10:00 AM', 'Building A, Room 101' FROM cs
    RETURNING id
  ),
  sec2 AS (
    INSERT INTO sections (course_id, section_number, schedule, location)
    SELECT id, '001', 'TTh 2:00-3:30 PM', 'Building B, Room 205' FROM math
    RETURNING id
  )
INSERT INTO enrollments (student_id, section_id)
SELECT stu.id, sec1.id FROM stu, sec1
UNION ALL
SELECT stu.id, sec2.id FROM stu, sec2;
```

---

## ✅ Step 4: Verify Everything Works

### 4.1 Check Data
Run this query:
```sql
SELECT 
  u.name as student,
  c.code as course,
  s.section_number as section
FROM enrollments e
JOIN users u ON e.student_id = u.id
JOIN sections s ON e.section_id = s.id
JOIN courses c ON s.course_id = c.id;
```

Should show your enrollments!

### 4.2 Test Login
1. Open the app
2. Login as instructor:
   ```
   Email: instructor@university.edu
   Password: demo123456
   ```
3. Should see courses listed!

### 4.3 Test Session Flow
1. **Instructor Window:**
   - Login as instructor
   - Click "Start Session" on a course
   - Session should start

2. **Student Window:** (open in incognito/different browser)
   - Login as student
   - Click "Check In Now"
   - Should see the session
   - Complete check-in

3. **Verify in Database:**
   ```sql
   SELECT * FROM sessions ORDER BY started_at DESC LIMIT 5;
   SELECT * FROM attendance ORDER BY timestamp DESC LIMIT 5;
   ```

---

## 🎉 You're Done!

Your backend is now **fully functional**!

### What You Can Do Now:

✅ **Login** with real authentication  
✅ **View Courses** from database  
✅ **Start Sessions** that persist  
✅ **Check In** with real validation  
✅ **View History** from database  
✅ **See Analytics** with real data  

---

## 🐛 Troubleshooting

### "Can't login"
```sql
-- Check if user exists
SELECT * FROM auth.users WHERE email = 'your@email.com';
SELECT * FROM users WHERE email = 'your@email.com';

-- If missing from users table, add it:
INSERT INTO users (id, email, name, role) 
VALUES ('<auth-user-id>', 'email@example.com', 'Name', 'role');
```

### "No courses showing"
```sql
-- Check if courses exist
SELECT * FROM courses;

-- Check enrollments for student
SELECT * FROM enrollments WHERE student_id = '<student-id>';
```

### "Can't start session"
```sql
-- Check for existing active session
SELECT * FROM sessions 
WHERE section_id = '<section-id>' AND status = 'active';

-- End it if needed:
UPDATE sessions 
SET status = 'ended', ended_at = NOW() 
WHERE id = '<session-id>';
```

### "Check-in not saving"
```sql
-- Check session is active
SELECT * FROM sessions WHERE id = '<session-id>' AND status = 'active';

-- Check for duplicate
SELECT * FROM attendance WHERE session_id = '<session-id>' AND student_id = '<student-id>';
```

---

## 📊 Verify Setup

Run this health check:
```sql
SELECT 
  'users' as table_name, 
  COUNT(*) as count 
FROM users
UNION ALL
SELECT 'courses', COUNT(*) FROM courses
UNION ALL
SELECT 'sections', COUNT(*) FROM sections
UNION ALL
SELECT 'enrollments', COUNT(*) FROM enrollments
UNION ALL
SELECT 'sessions', COUNT(*) FROM sessions
UNION ALL
SELECT 'attendance', COUNT(*) FROM attendance;
```

Expected results:
```
users:       3+ (admin, instructor, student)
courses:     2+ (CS101, MATH201)
sections:    2+ (one per course)
enrollments: 2+ (student enrolled in courses)
sessions:    0+ (created when starting)
attendance:  0+ (created when checking in)
```

---

## 🚀 Next Steps

### Add More Data
```sql
-- Add more students
-- (Create in Auth first, then add to users table)

-- Add more courses
INSERT INTO courses (code, name, description, instructor_id)
VALUES ('PHYS301', 'Quantum Mechanics', 'Quantum theory', '<instructor-id>');

-- Add more sections
INSERT INTO sections (course_id, section_number, schedule, location)
VALUES ('<course-id>', '002', 'TTh 11:00-12:30 PM', 'Building C');
```

### Test Advanced Features

1. **Offline Mode**
   - Disconnect internet
   - Try to check in
   - Reconnect
   - Should auto-sync

2. **Multiple Students**
   - Create 2-3 student accounts
   - Enroll them
   - Have them check in to same session

3. **Analytics**
   - Login as admin
   - View system statistics
   - Should show real counts

---

## 📚 Documentation

For more details:
- **BACKEND_INTEGRATION.md** - Complete guide
- **DATABASE_SCHEMA.md** - Schema details
- **BACKEND_SETUP.md** - Detailed setup
- **BACKEND_SUMMARY.md** - Overview

---

## 💡 Tips

1. **Use SQL Editor frequently**
   - Verify data after operations
   - Debug issues
   - Explore relationships

2. **Check Supabase Logs**
   - Functions → Logs for API errors
   - Auth → Logs for login issues

3. **Browser Console**
   - Watch for frontend errors
   - Check API calls
   - Debug flows

4. **Test Incrementally**
   - One feature at a time
   - Verify each step
   - Don't skip verification

---

## ✨ Success Criteria

You know it's working when:

✅ Login works with real credentials  
✅ Courses appear from database  
✅ Sessions can start/end  
✅ Check-ins save to database  
✅ History shows real data  
✅ No console errors  
✅ SQL queries return data  

---

## 🎯 That's It!

In just **15 minutes** you've set up:

- 6 database tables
- 15+ API endpoints
- Real authentication
- Complete data flow
- Production-ready backend

**Start testing and enjoy your fully-functional AttendCo!** 🎉

---

**Need help?** 
- Check the troubleshooting section above
- Review the documentation files
- Check Supabase logs
- Inspect browser console

**Everything working?**  
🎊 Congratulations! Your attendance system is live!
