# Database Schema for AttendCo

## Instructions

Run these SQL commands in your Supabase SQL Editor to set up the database:

```sql
-- ============================================================================
-- USERS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('student', 'instructor', 'admin')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can view their own data" ON users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own data" ON users
  FOR UPDATE USING (auth.uid() = id);

-- ============================================================================
-- COURSES TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  instructor_id UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Anyone can view courses" ON courses
  FOR SELECT USING (true);

CREATE POLICY "Instructors can create courses" ON courses
  FOR INSERT WITH CHECK (
    auth.uid() = instructor_id AND
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'instructor')
  );

CREATE POLICY "Instructors can update their courses" ON courses
  FOR UPDATE USING (auth.uid() = instructor_id);

-- ============================================================================
-- SECTIONS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS sections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  section_number TEXT NOT NULL,
  schedule TEXT,
  location TEXT,
  max_students INTEGER DEFAULT 120,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(course_id, section_number)
);

-- Enable RLS
ALTER TABLE sections ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Anyone can view sections" ON sections
  FOR SELECT USING (true);

CREATE POLICY "Instructors can create sections" ON sections
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM courses 
      WHERE id = course_id AND instructor_id = auth.uid()
    )
  );

-- ============================================================================
-- ENROLLMENTS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS enrollments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  section_id UUID NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
  enrolled_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(student_id, section_id)
);

-- Enable RLS
ALTER TABLE enrollments ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Students can view their enrollments" ON enrollments
  FOR SELECT USING (auth.uid() = student_id);

CREATE POLICY "Students can enroll" ON enrollments
  FOR INSERT WITH CHECK (auth.uid() = student_id);

-- ============================================================================
-- SESSIONS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  section_id UUID NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
  instructor_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  instructor_secret TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('active', 'ended')) DEFAULT 'active',
  started_at TIMESTAMPTZ NOT NULL,
  ended_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Anyone can view sessions" ON sessions
  FOR SELECT USING (true);

CREATE POLICY "Instructors can create sessions" ON sessions
  FOR INSERT WITH CHECK (auth.uid() = instructor_id);

CREATE POLICY "Instructors can update their sessions" ON sessions
  FOR UPDATE USING (auth.uid() = instructor_id);

-- Index for active sessions
CREATE INDEX IF NOT EXISTS idx_sessions_active ON sessions(section_id, status) WHERE status = 'active';

-- ============================================================================
-- ATTENDANCE TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  proof TEXT NOT NULL,
  rssi INTEGER NOT NULL,
  timestamp TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('present', 'late', 'absent')) DEFAULT 'present',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(session_id, student_id)
);

-- Enable RLS
ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Students can view their attendance" ON attendance
  FOR SELECT USING (auth.uid() = student_id);

CREATE POLICY "Students can create attendance" ON attendance
  FOR INSERT WITH CHECK (auth.uid() = student_id);

CREATE POLICY "Instructors can view session attendance" ON attendance
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM sessions s
      WHERE s.id = session_id AND s.instructor_id = auth.uid()
    )
  );

-- Indexes
CREATE INDEX IF NOT EXISTS idx_attendance_session ON attendance(session_id);
CREATE INDEX IF NOT EXISTS idx_attendance_student ON attendance(student_id);
CREATE INDEX IF NOT EXISTS idx_attendance_timestamp ON attendance(timestamp);

-- ============================================================================
-- FUNCTIONS
-- ============================================================================

-- Update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_courses_updated_at BEFORE UPDATE ON courses
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_sections_updated_at BEFORE UPDATE ON sections
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- SEED DATA (Optional - for testing)
-- ============================================================================

-- Note: You'll need to create users through the Auth API first, then insert their profiles

-- Example: After creating users with Auth, insert demo data:
/*
-- Create demo courses (replace instructor_id with actual UUID)
INSERT INTO courses (code, name, description, instructor_id) VALUES
  ('CS101', 'Introduction to Computer Science', 'Fundamentals of programming', '<instructor-uuid>'),
  ('MATH201', 'Calculus II', 'Integral calculus and series', '<instructor-uuid>'),
  ('PHYS301', 'Quantum Mechanics', 'Introduction to quantum theory', '<instructor-uuid>');

-- Create demo sections (replace course_id with actual UUIDs)
INSERT INTO sections (course_id, section_number, schedule, location) VALUES
  ('<course-uuid>', '001', 'MWF 9:00-10:00 AM', 'Building A, Room 101'),
  ('<course-uuid>', '002', 'TTh 2:00-3:30 PM', 'Building B, Room 205');

-- Create demo enrollments (replace student_id and section_id with actual UUIDs)
INSERT INTO enrollments (student_id, section_id) VALUES
  ('<student-uuid>', '<section-uuid>');
*/
```

## Table Relationships

```
users (id) ← courses (instructor_id)
courses (id) ← sections (course_id)
users (id) ← enrollments (student_id)
sections (id) ← enrollments (section_id)
sections (id) ← sessions (section_id)
users (id) ← sessions (instructor_id)
sessions (id) ← attendance (session_id)
users (id) ← attendance (student_id)
```

## Row Level Security (RLS)

All tables have RLS enabled with policies that:
- Allow users to view their own data
- Allow students to view/create their enrollments and attendance
- Allow instructors to manage their courses/sections/sessions
- Allow instructors to view attendance for their sessions
- Protect sensitive data from unauthorized access

## Indexes

Optimized indexes for:
- Active session lookups
- Attendance queries by session
- Attendance queries by student
- Temporal queries on attendance

## Setup Steps

1. **Copy SQL to Supabase SQL Editor**
   - Go to your Supabase Dashboard
   - Navigate to SQL Editor
   - Paste the SQL commands above
   - Run the script

2. **Create Initial Users**
   - Use the `/auth/signup` endpoint
   - Or create users in Supabase Auth dashboard
   - User metadata will include name and role

3. **Verify Tables**
   - Check Table Editor in Supabase
   - Verify all 6 tables exist
   - Check RLS policies are active

4. **Test Connection**
   - Login through the app
   - Create a course
   - Start a session
   - Check in as student

## Notes

- All timestamps are in UTC
- UUIDs are auto-generated
- Cascading deletes protect data integrity
- RLS policies enforce authorization
- Indexes optimize common queries
