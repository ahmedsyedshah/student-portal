const express = require('express');
const User = require('../models/User');
const { auth, adminAuth } = require('../middleware/auth');
const uploadFiles = require('../middleware/upload');
const fs = require('fs');
const path = require('path');
const router = express.Router();

// Submit admission form
router.post('/submit', auth, uploadFiles, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    if (user.hasSubmittedAdmissionForm) {
      return res.status(400).json({ message: 'Admission form already submitted' });
    }
    
    // Parse the form data from the request
    let formData = {};
    try {
      formData = JSON.parse(req.body.data);
    } catch (parseError) {
      return res.status(400).json({ message: 'Invalid form data format' });
    }

    // Handle file uploads
    const documents = {};
    
    if (req.files) {
      if (req.files['passportPic']) {
        documents.passportPic = req.files['passportPic'][0].path;
      }
      if (req.files['cnicDoc']) {
        documents.cnicDoc = req.files['cnicDoc'][0].path;
      }
      if (req.files['academicDocs']) {
        documents.academicDocs = req.files['academicDocs'].map(file => file.path);
      }
      if (req.files['paymentReceipt']) {
        documents.paymentReceipt = req.files['paymentReceipt'][0].path;
      }
    }
    
    // Log the form data for debugging
    console.log('Form data received:', {
      courseDetails: formData.courseDetails,
      hasMainCategory: !!formData.courseDetails?.mainCategory
    });
    
    // Update user with admission form data
    user.admissionForm = {
      ...formData,
      documents: documents
    };
    user.hasSubmittedAdmissionForm = true;
    
    await user.save();
    
    // Log the saved data for verification
    console.log('User admission form saved:', {
      userId: user._id,
      courseName: user.admissionForm.courseDetails?.courseName,
      mainCategory: user.admissionForm.courseDetails?.mainCategory,
      hasSubmitted: user.hasSubmittedAdmissionForm
    });
    
    res.json({ message: 'Admission form submitted successfully. Waiting for admin approval.' });
  } catch (err) {
    console.error('Submission error:', err.message);
    
    // Clean up uploaded files if there was an error
    if (req.files) {
      Object.values(req.files).forEach(fileArray => {
        fileArray.forEach(file => {
          fs.unlink(file.path, (err) => {
            if (err) console.error('Error deleting file:', err);
          });
        });
      });
    }
    
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

// Get admission form data (for admin)
router.get('/:userId', adminAuth, async (req, res) => {
  try {
    const user = await User.findById(req.params.userId).select('-password');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    if (!user.hasSubmittedAdmissionForm) {
      return res.status(404).json({ message: 'Admission form not submitted yet' });
    }
    
    res.json(user.admissionForm);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;