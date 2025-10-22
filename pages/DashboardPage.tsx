import React, { useState, useEffect } from 'react';
import { UserGroupIcon, AcademicCapIcon, BookOpenIcon, PresentationChartLineIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../hooks/useAuth';
import { apiService } from '../services/apiService';

interface Stats {
  students: number;
  teachers: number;
  courses: number;
  attendance: number;
}

const StatCard: React.FC<{ icon: React.ReactNode; title: string; value: number; color: string }> = ({ icon, title, value, color }) => (
  <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 flex items-center">
    <div className={`p-3 rounded-full mr-4 ${color}`}>
      {icon}
    </div>
    <div>
      <p className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase">{title}</p>
      <p className="text-3xl font-bold text-gray-800 dark:text-gray-100">{value}</p>
    </div>
  </div>
);

const DashboardPage: React.FC = () => {
  const { user, token } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      if (!token) return;
      setLoading(true);
      try {
        // In a real app, you'd likely have a dedicated endpoint for stats.
        // Here, we fetch all data and get the length.
        const [studentData, teacherData, courseData, attendanceData] = await Promise.all([
          apiService.getStudents(token),
          apiService.getTeachers(token),
          apiService.getCourses(token),
          apiService.getAttendance(token)
        ]);
        setStats({
          students: studentData.length,
          teachers: teacherData.length,
          courses: courseData.length,
          attendance: attendanceData.length,
        });
      } catch (error) {
        console.error("Failed to fetch dashboard stats:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [token]);

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 mb-6">
        Welcome back, {user?.name}!
      </h1>
      {loading ? (
        <p>Loading stats...</p>
      ) : stats ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard icon={<UserGroupIcon className="h-8 w-8 text-white" />} title="Total Students" value={stats.students} color="bg-blue-500" />
          <StatCard icon={<AcademicCapIcon className="h-8 w-8 text-white" />} title="Total Teachers" value={stats.teachers} color="bg-green-500" />
          <StatCard icon={<BookOpenIcon className="h-8 w-8 text-white" />} title="Total Courses" value={stats.courses} color="bg-purple-500" />
          <StatCard icon={<PresentationChartLineIcon className="h-8 w-8 text-white" />} title="Attendance Records" value={stats.attendance} color="bg-yellow-500" />
        </div>
      ) : (
        <p>Could not load dashboard statistics.</p>
      )}
    </div>
  );
};

export default DashboardPage;
