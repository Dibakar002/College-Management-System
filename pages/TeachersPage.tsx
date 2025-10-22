import React, { useState, useEffect, useMemo } from 'react';
import { apiService } from '../services/apiService';
import { Teacher } from '../types';
import { PlusIcon, PencilIcon, TrashIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../hooks/useAuth';

const TeachersPage: React.FC = () => {
  const { token } = useAuth();
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchTeachers = async () => {
      if (!token) return;
      setLoading(true);
      try {
        const data = await apiService.getTeachers(token);
        setTeachers(data);
      } catch (error) {
        console.error("Failed to fetch teachers:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchTeachers();
  }, [token]);

  const filteredTeachers = useMemo(() => {
    return teachers.filter(teacher =>
      teacher.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      teacher.teacherId.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [teachers, searchTerm]);

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this teacher?') && token) {
      try {
        await apiService.deleteTeacher(id, token);
        setTeachers(teachers.filter(t => t.id !== id));
      } catch (error) {
        console.error("Failed to delete teacher:", error);
        alert("Failed to delete teacher.");
      }
    }
  };

  return (
    <div className="container mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100">Teachers</h1>
        <button className="bg-primary-600 text-white px-4 py-2 rounded-lg flex items-center hover:bg-primary-700">
          <PlusIcon className="h-5 w-5 mr-2" />
          Add Teacher
        </button>
      </div>

       <div className="mb-4">
        <input
          type="text"
          placeholder="Search by name or ID..."
          className="w-full md:w-1/3 px-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-x-auto">
        <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
          <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
            <tr>
              <th scope="col" className="px-6 py-3">Teacher ID</th>
              <th scope="col" className="px-6 py-3">Name</th>
              <th scope="col" className="px-6 py-3">Department</th>
              <th scope="col" className="px-6 py-3">Subjects</th>
              <th scope="col" className="px-6 py-3">Contact</th>
              <th scope="col" className="px-6 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} className="text-center py-4">Loading...</td></tr>
            ) : (
              filteredTeachers.map(teacher => (
                <tr key={teacher.id} className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                  <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{teacher.teacherId}</td>
                  <td className="px-6 py-4">{teacher.name}</td>
                  <td className="px-6 py-4">{teacher.department}</td>
                  <td className="px-6 py-4">{teacher.subjects.join(', ')}</td>
                  <td className="px-6 py-4">{teacher.contact}</td>
                  <td className="px-6 py-4 flex space-x-2">
                    <button className="p-1 text-blue-600 hover:text-blue-800"><PencilIcon className="h-5 w-5" /></button>
                    <button onClick={() => handleDelete(teacher.id)} className="p-1 text-red-600 hover:text-red-800"><TrashIcon className="h-5 w-5" /></button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TeachersPage;
