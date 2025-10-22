import React, { useState, useEffect } from 'react';
import { apiService } from '../services/apiService';
import { Course } from '../types';
import { PlusIcon, PencilIcon, TrashIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../hooks/useAuth';
import { ROLES } from '../constants';

const CoursesPage: React.FC = () => {
  const { user, token } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCourses = async () => {
      if (!token) return;
      setLoading(true);
      try {
        const data = await apiService.getCourses(token);
        setCourses(data);
      } catch (error) {
        console.error("Failed to fetch courses:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, [token]);
  
  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this course?') && token) {
      try {
        await apiService.deleteCourse(id, token);
        setCourses(courses.filter(c => c.id !== id));
      } catch (error) {
        console.error("Failed to delete course:", error);
        alert("Failed to delete course.");
      }
    }
  };

  return (
    <div className="container mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100">Courses</h1>
        {user?.role === ROLES.ADMIN && (
          <button className="bg-primary-600 text-white px-4 py-2 rounded-lg flex items-center hover:bg-primary-700">
            <PlusIcon className="h-5 w-5 mr-2" />
            Add Course
          </button>
        )}
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-x-auto">
        <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
          <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
            <tr>
              <th scope="col" className="px-6 py-3">Course ID</th>
              <th scope="col" className="px-6 py-3">Name</th>
              <th scope="col" className="px-6 py-3">Department</th>
              <th scope="col" className="px-6 py-3">Credits</th>
              {user?.role === ROLES.ADMIN && <th scope="col" className="px-6 py-3">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={user?.role === ROLES.ADMIN ? 5 : 4} className="text-center py-4">Loading...</td></tr>
            ) : (
              courses.map(course => (
                <tr key={course.id} className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                  <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{course.courseId}</td>
                  <td className="px-6 py-4">{course.name}</td>
                  <td className="px-6 py-4">{course.department}</td>
                  <td className="px-6 py-4">{course.credits}</td>
                  {user?.role === ROLES.ADMIN && (
                    <td className="px-6 py-4 flex space-x-2">
                      <button className="p-1 text-blue-600 hover:text-blue-800"><PencilIcon className="h-5 w-5" /></button>
                      <button onClick={() => handleDelete(course.id)} className="p-1 text-red-600 hover:text-red-800"><TrashIcon className="h-5 w-5" /></button>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CoursesPage;
