// components/AttendanceManager.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { format, parseISO } from 'date-fns';

const AttendanceManager = ({ teacher, students }) => {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [availableDates, setAvailableDates] = useState([]);

  useEffect(() => {
    fetchAttendanceData();
    fetchAvailableDates();
  }, [selectedDate]);

const fetchAttendanceData = async () => {
  try {
    const token = localStorage.getItem('token');
    const config = {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    };

    const res = await axios.get(`https://student-portal-production-71e7.up.railway.app/api/attendance/date/${selectedDate}`, config);
    
    if (res.data && res.data.length > 0) {
      // Handle both populated and unpopulated records
      const formattedRecords = res.data.map(record => ({
        _id: record._id,
        studentId: record.studentId._id || record.studentId, // Handle both cases
        studentName: record.studentId.name || record.studentName, // Handle both cases
        status: record.status,
        date: record.date
      }));
      setAttendanceRecords(formattedRecords);
      setIsEditing(true);
    } else {
      // Initialize with default records (all absent)
      const defaultRecords = students.map(student => ({
        studentId: student._id,
        studentName: student.name,
        status: 'absent',
        date: selectedDate
      }));
      setAttendanceRecords(defaultRecords);
      setIsEditing(false);
    }
  } catch (err) {
    console.error('Error fetching attendance data:', err);
    setMessage('Error loading attendance data');
  }
};

  const fetchAvailableDates = async () => {
    try {
      const token = localStorage.getItem('token');
      const config = {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      };

      const res = await axios.get('https://student-portal-production-71e7.up.railway.app/api/attendance/dates', config);
      setAvailableDates(res.data);
    } catch (err) {
      console.error('Error fetching available dates:', err);
    }
  };

  const handleStatusChange = (studentId, newStatus) => {
    setAttendanceRecords(prevRecords => 
      prevRecords.map(record => 
        record.studentId === studentId ? { ...record, status: newStatus } : record
      )
    );
  };

// components/AttendanceManager.js (update the handleSubmit function)
const handleSubmit = async () => {
  setIsSubmitting(true);
  setMessage('');

  try {
    const token = localStorage.getItem('token');
    const config = {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    };

    const payload = {
      date: selectedDate,
      attendanceRecords: attendanceRecords.map(record => ({
        studentId: record.studentId || record.studentId._id, // Handle both populated and unpopulated records
        status: record.status
      }))
    };

    const res = await axios.post('https://student-portal-production-71e7.up.railway.app/api/attendance/submit', payload, config);
    
    setMessage('Attendance submitted successfully!');
    setIsEditing(true); // Switch to edit mode after submission
    fetchAvailableDates(); // Refresh available dates
    
    // Refresh the attendance data to get the updated records
    fetchAttendanceData();
  } catch (err) {
    console.error('Error submitting attendance:', err);
    setMessage('Error submitting attendance: ' + (err.response?.data?.message || err.message));
  } finally {
    setIsSubmitting(false);
  }
};

  const toggleStatus = (studentId, currentStatus) => {
    let newStatus;
    switch (currentStatus) {
      case 'absent':
        newStatus = 'present';
        break;
      case 'present':
        newStatus = 'leave';
        break;
      case 'leave':
        newStatus = 'absent';
        break;
      default:
        newStatus = 'absent';
    }
    handleStatusChange(studentId, newStatus);
  };

  const getStatusButtonClass = (status) => {
    switch (status) {
      case 'present': return 'btn-present';
      case 'absent': return 'btn-absent';
      case 'leave': return 'btn-leave';
      default: return 'btn-absent';
    }
  };

  const getStatusText = (status) => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  return (
    <div className="attendance-manager">
      <h1>Attendance Management</h1>
      <p>Course: {teacher.teacherCourse}</p>

      <div className="date-selector">
        <label htmlFor="attendance-date">Select Date: </label>
        <input
          type="date"
          id="attendance-date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
        />
        {availableDates.length > 0 && (
          <div className="available-dates">
            <p>Available dates with records:</p>
            <div className="date-badges">
              {availableDates.map(date => (
                <span
                  key={date}
                  className={`date-badge ${date === selectedDate ? 'active' : ''}`}
                  onClick={() => setSelectedDate(date)}
                >
                  {format(parseISO(date), 'MMM dd, yyyy')}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {message && (
        <div className={`message ${message.includes('Error') ? 'error' : 'success'}`}>
          {message}
        </div>
      )}

      <div className="attendance-list">
        <h2>Student Attendance for {format(parseISO(selectedDate), 'MMMM dd, yyyy')}</h2>
        
        {attendanceRecords.length === 0 ? (
          <p>No students found for this course.</p>
        ) : (
          <div className="attendance-table">
            <table>
              <thead>
                <tr>
                  <th>Student Name</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {attendanceRecords.map(record => (
                  <tr key={record.studentId}>
                    <td>{record.studentName}</td>
                    <td>
                      <span className={`status-badge ${record.status}`}>
                        {getStatusText(record.status)}
                      </span>
                    </td>
                    <td>
                      <button
                        className={`btn ${getStatusButtonClass(record.status)}`}
                        onClick={() => toggleStatus(record.studentId, record.status)}
                        disabled={isSubmitting}
                      >
                        Mark {getStatusText(record.status === 'absent' ? 'present' : 
                                          record.status === 'present' ? 'leave' : 'absent')}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="attendance-actions">
          <button
            className={`btn ${isEditing ? 'btn-edit' : 'btn-submit'}`}
            onClick={handleSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Processing...' : isEditing ? 'Update Attendance' : 'Submit Attendance'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AttendanceManager;