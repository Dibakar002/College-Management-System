import React, { useState, useEffect, useMemo } from 'react';
import { apiService } from '../services/apiService';
import { Student } from '../types';
import { PlusIcon, PencilIcon, TrashIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../hooks/useAuth';
import { ROLES } from '../constants';

const StudentsPage: React.FC = () => {
  const { user, token } = useAuth();
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDept, setFilterDept] = useState('');

  useEffect(() => {
    const fetchStudents = async () => {
      if (!token) return;
      setLoading(true);
      try {
        const data = await apiService.getStudents(token);
        setStudents(data);
      } catch (error) {
        console.error("Failed to fetch students:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStudents();
  }, [token]);

  const filteredStudents = useMemo(() => {
    return students
      .filter(student => 
        student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.rollNo.toLowerCase().includes(searchTerm.toLowerCase())
      )
      .filter(student => 
        filterDept ? student.department === filterDept : true
      );
  }, [students, searchTerm, filterDept]);

  const departments = useMemo(() => [...new Set(students.map(s => s.department))], [students]);

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this student?') && token) {
        try {
            await apiService.deleteStudent(id, token);
            setStudents(students.filter(s => s.id !== id));
        } catch (error) {
            console.error("Failed to delete student:", error);
            alert("Failed to delete student.");
        }
    }
  };

  return (
    <div className="container mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100">Students</h1>
        {user?.role === ROLES.ADMIN && (
          <button className="bg-primary-600 text-white px-4 py-2 rounded-lg flex items-center hover:bg-primary-700">
            <PlusIcon className="h-5 w-5 mr-2" />
            Add Student
          </button>
        )}
      </div>

      <div className="mb-4 flex space-x-4">
        <input
          type="text"
          placeholder="Search by name or roll no..."
          className="w-full md:w-1/3 px-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
        />
        <select
          className="px-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"
          value={filterDept}
          onChange={e => setFilterDept(e.target.value)}
        >
          <option value="">All Departments</option>
          {departments.map(dept => <option key={dept} value={dept}>{dept}</option>)}
        </select>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-x-auto">
        <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
          <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
            <tr>
              <th scope="col" className="px-6 py-3">Roll No</th>
              <th scope="col" className="px-6 py-3">Name</th>
              <th scope="col" className="px-6 py-3">Department</th>
              <th scope="col" className="px-6 py-3">Year</th>
              <th scope="col" className="px-6 py-3">Contact</th>
              {user?.role === ROLES.ADMIN && <th scope="col" className="px-6 py-3">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={user?.role === ROLES.ADMIN ? 6 : 5} className="text-center py-4">Loading...</td></tr>
            ) : (
              filteredStudents.map(student => (
                <tr key={student.id} className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                  <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{student.rollNo}</td>
                  <td className="px-6 py-4">{student.name}</td>
                  <td className="px-6 py-4">{student.department}</td>
                  <td className="px-6 py-4">{student.year}</td>
                  <td className="px-6 py-4">{student.contact}</td>
                  {user?.role === ROLES.ADMIN && (
                    <td className="px-6 py-4 flex space-x-2">
                      <button className="p-1 text-blue-600 hover:text-blue-800"><PencilIcon className="h-5 w-5" /></button>
                      <button onClick={() => handleDelete(student.id)} className="p-1 text-red-600 hover:text-red-800"><TrashIcon className="h-5 w-5" /></button>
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

export default StudentsPage;
