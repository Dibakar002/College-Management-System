import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../hooks/useAuth';
import { apiService } from '../services/apiService';
import { Course, Student, Attendance } from '../types';
import { ROLES } from '../constants';

const TeacherAttendanceView: React.FC = () => {
    const { token } = useAuth();
    const [courses, setCourses] = useState<Course[]>([]);
    const [students, setStudents] = useState<Student[]>([]);
    const [selectedCourse, setSelectedCourse] = useState<string>('');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [attendance, setAttendance] = useState<Map<string, boolean>>(new Map());

    useEffect(() => {
        if (!token) return;
        apiService.getCourses(token).then(setCourses);
        apiService.getStudents(token).then(setStudents);
    }, [token]);

    const studentsInCourse = useMemo(() => {
        const course = courses.find(c => c.id === selectedCourse);
        if (!course) return [];
        return students.filter(s => s.department === course.department);
    }, [students, courses, selectedCourse]);

    const handleAttendanceChange = (studentId: string, present: boolean) => {
        setAttendance(prev => new Map(prev).set(studentId, present));
    };

    const saveAttendance = async () => {
        if (!selectedCourse) {
            alert('Please select a course.');
            return;
        }
        if (!token) {
            alert('Authentication error.');
            return;
        }
        const records = Array.from(attendance.entries()).map(([studentId, present]) => ({
            studentId,
            courseId: selectedCourse,
            date,
            present
        }));
        try {
            await apiService.saveAttendance(records, token);
            alert('Attendance saved successfully!');
        } catch (error) {
            console.error("Failed to save attendance", error);
            alert('Failed to save attendance.');
        }
    };

    return (
        <div>
            <div className="flex space-x-4 mb-4">
                <select onChange={e => setSelectedCourse(e.target.value)} value={selectedCourse} className="px-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600">
                    <option value="">Select Course</option>
                    {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <input type="date" value={date} onChange={e => setDate(e.target.value)} className="px-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600" />
            </div>
            {selectedCourse && (
                <>
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-x-auto">
                        <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                            <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                <tr>
                                    <th className="px-6 py-3">Roll No</th>
                                    <th className="px-6 py-3">Name</th>
                                    <th className="px-6 py-3">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {studentsInCourse.map(student => (
                                    <tr key={student.id} className="bg-white dark:bg-gray-800 border-b dark:border-gray-700">
                                        <td className="px-6 py-4">{student.rollNo}</td>
                                        <td className="px-6 py-4">{student.name}</td>
                                        <td className="px-6 py-4">
                                            <label className="mr-4"><input type="radio" name={`att-${student.id}`} checked={attendance.get(student.id) === true} onChange={() => handleAttendanceChange(student.id, true)} /> Present</label>
                                            <label><input type="radio" name={`att-${student.id}`} checked={attendance.get(student.id) === false} onChange={() => handleAttendanceChange(student.id, false)} /> Absent</label>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <button onClick={saveAttendance} className="mt-4 bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700">Save Attendance</button>
                </>
            )}
        </div>
    );
};


const StudentAttendanceView: React.FC = () => {
    const { user, token } = useAuth();
    const [attendance, setAttendance] = useState<Attendance[]>([]);
    const [courses, setCourses] = useState<Course[]>([]);
    
    useEffect(() => {
        if(user && token) {
            apiService.getStudentAttendance(user.id, token).then(setAttendance);
            apiService.getCourses(token).then(setCourses);
        }
    }, [user, token]);

    const courseMap = useMemo(() => new Map(courses.map(c => [c.id, c.name])), [courses]);

    return (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                    <tr>
                        <th className="px-6 py-3">Date</th>
                        <th className="px-6 py-3">Course</th>
                        <th className="px-6 py-3">Status</th>
                    </tr>
                </thead>
                <tbody>
                    {attendance.map(att => (
                        <tr key={att.id} className="bg-white dark:bg-gray-800 border-b dark:border-gray-700">
                            <td className="px-6 py-4">{att.date}</td>
                            <td className="px-6 py-4">{courseMap.get(att.courseId) || 'Unknown Course'}</td>
                            <td className="px-6 py-4">
                                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${att.present ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'}`}>
                                    {att.present ? 'Present' : 'Absent'}
                                </span>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};


const AttendancePage: React.FC = () => {
  const { user } = useAuth();

  return (
    <div className="container mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100">Attendance</h1>
      </div>
      { (user?.role === ROLES.TEACHER || user?.role === ROLES.ADMIN) && <TeacherAttendanceView /> }
      { user?.role === ROLES.STUDENT && <StudentAttendanceView /> }
    </div>
  );
};

export default AttendancePage;
