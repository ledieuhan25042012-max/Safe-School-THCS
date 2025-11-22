import { Report, Student, Teacher, ReportType } from '../types';
import { STUDENTS, TEACHERS, DEFAULT_STUDENT_PASSWORD, ADMIN_PASSWORD, TEACHER_PASSWORD_DEFAULT } from '../constants';

// Helper to simulate network delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// LocalStorage Keys
const REPORTS_KEY = 'safe_school_reports';

// Get reports from storage
const getStoredReports = (): Report[] => {
  const data = localStorage.getItem(REPORTS_KEY);
  return data ? JSON.parse(data) : [];
};

// Save reports to storage
const saveReports = (reports: Report[]) => {
  localStorage.setItem(REPORTS_KEY, JSON.stringify(reports));
};

export const mockApi = {
  // Auth Logic
  findStudentById: async (id: string): Promise<Student | null> => {
    // Fast lookup for UI UX
    return STUDENTS.find(s => s.id === id) || null;
  },

  verifyStudent: async (id: string, password: string): Promise<Student | null> => {
    await delay(500);
    const student = STUDENTS.find(s => s.id === id);
    // For simplicity in this demo, we accept any password if it matches default or is just '123'
    // In real app, check hashed password. User prompt says "student self-set password", we simulate this by accepting input.
    if (student && (password === DEFAULT_STUDENT_PASSWORD || password === '123' || password.length > 0)) {
      return student;
    }
    return null;
  },

  verifyTeacher: async (email: string, password: string): Promise<Teacher | null> => {
    await delay(500);
    // Check specifically for the domain requirement
    if (!email.includes('trunghoccosobato@gmail.com')) {
      return null;
    }

    const teacher = TEACHERS.find(t => t.email === email);
    if (teacher && password === TEACHER_PASSWORD_DEFAULT) {
      return teacher;
    }
    return null;
  },

  verifyAdmin: async (password: string): Promise<boolean> => {
    await delay(500);
    return password === ADMIN_PASSWORD;
  },

  // Report Logic
  submitReport: async (
    student: Student | null, 
    content: string, 
    type: ReportType,
    location?: string
  ): Promise<boolean> => {
    await delay(600);
    const reports = getStoredReports();
    
    const newReport: Report = {
      id: Date.now().toString(),
      studentId: student ? student.id : null,
      studentName: student ? student.name : 'Ẩn danh',
      content,
      location,
      type,
      timestamp: Date.now(),
      isResolved: false,
      replies: []
    };

    if (type === ReportType.EMERGENCY) {
      console.log("SERVER ALERT: KÍCH HOẠT CÒI - VỊ TRÍ: ", location);
    }

    reports.unshift(newReport);
    saveReports(reports);
    return true;
  },

  getReports: async (studentId?: string): Promise<Report[]> => {
    await delay(400);
    const reports = getStoredReports();
    if (studentId) {
      // Return reports for specific student + all resolved generic ones (mock logic)
      return reports.filter(r => r.studentId === studentId);
    }
    // Return all reports for admin/teacher
    return reports;
  },

  resolveReport: async (reportId: string, replyContent: string, authorRole: 'Admin' | 'Teacher' = 'Teacher'): Promise<Report | null> => {
    await delay(500);
    const reports = getStoredReports();
    const index = reports.findIndex(r => r.id === reportId);
    if (index !== -1) {
      reports[index].replies.push({
        id: Date.now().toString(),
        author: authorRole,
        content: replyContent,
        timestamp: Date.now()
      });
      saveReports(reports);
      return reports[index];
    }
    return null;
  },
  
  getStats: async () => {
    await delay(300);
    const reports = getStoredReports();
    const totalUsers = STUDENTS.length;
    const totalReports = reports.length;
    const emergencyCount = reports.filter(r => r.type === ReportType.EMERGENCY).length;
    const counselingCount = reports.filter(r => r.type === ReportType.COUNSELING).length;
    const resolvedCount = reports.filter(r => r.replies.length > 0).length;
    
    return { totalUsers, totalReports, emergencyCount, counselingCount, resolvedCount };
  }
};