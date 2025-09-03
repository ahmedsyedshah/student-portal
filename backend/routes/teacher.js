const express = require('express');
const User = require('../models/User');
const { teacherAuth } = require('../middleware/auth');
const router = express.Router();

// Get students for a specific teacher's course
router.get('/students', teacherAuth, async (req, res) => {
  try {
    console.log('Teacher course:', req.user.teacherCourse);
    console.log('Teacher ID:', req.user.id);
    
    // Find students who are approved and enrolled in the teacher's course
    const students = await User.find({
      isApproved: true,
      isTeacher: false,
      hasSubmittedAdmissionForm: true,
      $or: [
        { 'admissionForm.courseDetails.mainCategory': req.user.teacherCourse },
        { 
          'admissionForm.courseDetails.courseName': { 
            $regex: req.user.teacherCourse.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 
            $options: 'i' 
          } 
        }
      ]
    }).select('-password');

    console.log('Found students:', students.length);
    console.log('Students details:', students.map(s => ({
      name: s.name,
      course: s.admissionForm?.courseDetails?.courseName,
      mainCategory: s.admissionForm?.courseDetails?.mainCategory,
      teacherCourse: req.user.teacherCourse
    })));

    res.json(students);
  } catch (err) {
    console.error('Error in teacher route:', err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;