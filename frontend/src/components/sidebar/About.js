import React from 'react';

const About = () => {
  return (
    <div className="about-page">
      <h1>About Us</h1>
      <p className="lead">Empowering young minds with practical IT skills since 2016</p>

      <h2>Our Mission</h2>
      <p>Our mission is to empower students and professionals with practical, career-focused IT skills and help young minds become confident, skilled, and financially independent in today's digital world.</p>

      <h2>Journey Highlights</h2>
      <ul>
        <li>Established in 2021 under Hello World Technologies</li>
        <li>3,500+ students trained across 40+ batches</li>
        <li>Community of 400+ professionals inside Cubicle Co-working</li>
        <li>20+ IT companies working within Cubicle</li>
        <li>Partnerships with PSEB & PITB</li>
        <li>2,000+ success stories — jobs, freelancing & career launches</li>
      </ul>

      <h2>Why Choose Us?</h2>
      <div className="row">
        <div className="col-md-6">
          <ul>
            <li>Free Career Guidance</li>
            <li>Freelancing Mentorship</li>
            <li>Real-Time Projects</li>
            <li>Quizzes & Tests</li>
            <li>Resume Building</li>
            <li>Career Counseling</li>
          </ul>
        </div>
        <div className="col-md-6">
          <ul>
            <li>Interview Preparation</li>
            <li>Industry Exposure</li>
            <li>Internship Opportunities</li>
            <li>Placement Assistance</li>
            <li>Completion Certificate</li>
            <li>Outsourcing Opportunities</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default About;