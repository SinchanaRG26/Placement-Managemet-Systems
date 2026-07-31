import React, { useState, useEffect, useRef } from 'react'
import './App.css'
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js'
import { Pie } from 'react-chartjs-2'

ChartJS.register(ArcElement, Tooltip, Legend)

const QUESTIONS_BANK = {
  dsa: [
    { question: "What is the time complexity of binary search?", options: ["O(1)", "O(n)", "O(log n)", "O(n log n)"], answer: 2 },
    { question: "Which data structure uses LIFO principle?", options: ["Queue", "Stack", "Array", "Linked List"], answer: 1 },
    { question: "What is the worst-case time complexity of quicksort?", options: ["O(n log n)", "O(n²)", "O(log n)", "O(n)"], answer: 1 }
  ],
  java: [
    { question: "Which keyword is used to inherit a class in Java?", options: ["implements", "extends", "inherits", "super"], answer: 1 },
    { question: "What is the default value of a boolean variable in Java?", options: ["true", "false", "null", "0"], answer: 1 },
    { question: "Which collection class allows duplicate elements?", options: ["Set", "Map", "List", "Queue"], answer: 2 }
  ],
  python: [
    { question: "How do you create a list in Python?", options: ["list = ()", "list = {}", "list = []", "list = <>"], answer: 2 },
    { question: "What is the output of 'hello'[1:4] in Python?", options: ["hell", "ello", "ell", "hel"], answer: 2 },
    { question: "Which keyword is used to define a function in Python?", options: ["function", "def", "define", "func"], answer: 1 }
  ],
  dbms: [
    { question: "What does ACID stand for in database transactions?", options: ["Atomicity, Consistency, Isolation, Durability", "Availability, Consistency, Integrity, Durability", "Atomicity, Consistency, Integrity, Durability", "Atomicity, Concurrency, Isolation, Durability"], answer: 0 },
    { question: "Which normal form eliminates transitive dependencies?", options: ["1NF", "2NF", "3NF", "BCNF"], answer: 2 }
  ],
  os: [
    { question: "What is the main purpose of an operating system?", options: ["To manage hardware resources", "To provide user interface", "To run applications", "All of the above"], answer: 3 },
    { question: "Which scheduling algorithm can lead to starvation?", options: ["FCFS", "Round Robin", "Shortest Job First", "Priority Scheduling"], answer: 3 }
  ],
  networking: [
    { question: "What protocol is used for sending email?", options: ["FTP", "SMTP", "HTTP", "TCP"], answer: 1 },
    { question: "Which layer of OSI model is responsible for routing?", options: ["Physical", "Data Link", "Network", "Transport"], answer: 2 }
  ]
}

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'))
  const [currentUser, setCurrentUser] = useState(() => {
    const user = localStorage.getItem('currentUser')
    return user ? JSON.parse(user) : null
  })

  const [students, setStudents] = useState([])
  const [applications, setApplications] = useState([])
  const [jobs, setJobs] = useState([])
  const [interviews, setInterviews] = useState([])
  const [documents, setDocuments] = useState([])
  const [pendingApps, setPendingApps] = useState([])

  const [activeSection, setActiveSection] = useState('home')
  const [activeStudentSection, setActiveStudentSection] = useState('profile')
  const [activeAdminSection, setActiveAdminSection] = useState('students')

  const [jobSearch, setJobSearch] = useState('')
  const [jobTypeFilter, setJobTypeFilter] = useState('')
  const [studentSearch, setStudentSearch] = useState('')
  const [deptFilter, setDeptFilter] = useState('')
  const [appSearch, setAppSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const [modals, setModals] = useState({
    apply: false,
    addJob: false,
    schedule: false,
    editProfile: false,
    resume: false,
    resources: false,
    assessment: false
  })

  const [selectedJob, setSelectedJob] = useState(null)
  const [selectedAppId, setSelectedAppId] = useState('')
  const [applyInfo, setApplyInfo] = useState('')
  
  const [currentAssessment, setCurrentAssessment] = useState(null)
  const [assessmentResult, setAssessmentResult] = useState(null)

  const [chatMessages, setChatMessages] = useState([
    {
      sender: 'bot',
      text: "👋 Hello! I'm your Placement Assistant. I can help you with options like resume writing, interview prep tips, technical assessments, and application guidance. What can I do for you?"
    }
  ])
  const [chatInput, setChatInput] = useState('')
  const chatEndRef = useRef(null)

  const [studentLoginForm, setStudentLoginForm] = useState({ email: '', password: '' })
  const [studentLoginAlert, setStudentLoginAlert] = useState(null)
  const [adminLoginForm, setAdminLoginForm] = useState({ email: '', password: '' })
  const [adminLoginAlert, setAdminLoginAlert] = useState(null)
  const [registerForm, setRegisterForm] = useState({ name: '', email: '', password: '', phone: '', department: '', cgpa: '', skills: '' })
  const [registerAlert, setRegisterAlert] = useState(null)
  const [profileEditForm, setProfileEditForm] = useState({ phone: '', cgpa: '', skills: '' })
  const [newJobForm, setNewJobForm] = useState({ company: '', position: '', type: 'Full-time', location: '', salary: '', description: '', requirements: '', deadline: '' })
  const [scheduleForm, setScheduleForm] = useState({ date: '', time: '', location: '', round: 'Technical Round 1' })

  const API_URL = 'http://localhost:5000/api'

  const apiCall = async (endpoint, method = 'GET', data = null) => {
    const headers = { 'Content-Type': 'application/json' }
    const currentToken = localStorage.getItem('token')
    if (currentToken) headers['x-auth-token'] = currentToken

    const options = { method, headers }
    if (data) options.body = JSON.stringify(data)

    try {
      const response = await fetch(`${API_URL}${endpoint}`, options)
      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(errorText || 'API execution context failure')
      }
      return await response.json()
    } catch (error) {
      console.error('API Error:', error)
      throw error
    }
  }

  const showSection = (section) => {
    setActiveSection(section)
    setStudentLoginAlert(null)
    setAdminLoginAlert(null)
    setRegisterAlert(null)
  }

  const showStudentSection = (section) => {
    setActiveStudentSection(section)
    if (section === 'profile') loadStudentProfile()
    if (section === 'applications') loadMyApplications()
    if (section === 'jobs') loadJobListings()
    if (section === 'interviews') loadMyInterviews()
    if (section === 'documents') loadMyDocuments()
  }

  const showAdminSection = (section) => {
    setActiveAdminSection(section)
    if (section === 'students') loadAllStudents()
    if (section === 'applications') loadAllApplications()
    if (section === 'jobs') loadJobPostings()
    if (section === 'interviews') loadAllInterviews()
  }

  const toggleModal = (modalName, isOpen) => {
    setModals(prev => ({ ...prev, [modalName]: isOpen }))
    if (modalName === 'assessment' && !isOpen) {
      setCurrentAssessment(null)
      setAssessmentResult(null)
    }
  }

  const handleStudentLogin = async (e) => {
    e.preventDefault()
    try {
      const result = await apiCall('/auth/login/student', 'POST', { email: studentLoginForm.email, password: studentLoginForm.password })
      localStorage.setItem('token', result.token)
      localStorage.setItem('currentUser', JSON.stringify(result.student))
      setToken(result.token)
      setCurrentUser(result.student)
      setStudentLoginAlert(null)
      setActiveSection('studentDashboard')
      setActiveStudentSection('profile')
    } catch (error) {
      setStudentLoginAlert(error.message)
    }
  }

  const handleAdminLogin = async (e) => {
    e.preventDefault()
    try {
      const result = await apiCall('/auth/login/admin', 'POST', { email: adminLoginForm.email, password: adminLoginForm.password })
      localStorage.setItem('token', result.token)
      localStorage.setItem('currentUser', JSON.stringify(result.admin))
      setToken(result.token)
      setCurrentUser(result.admin)
      setAdminLoginAlert(null)
      setActiveSection('adminDashboard')
      setActiveAdminSection('students')
    } catch (error) {
      setAdminLoginAlert(error.message)
    }
  }

  const handleRegisterStudent = async (e) => {
    e.preventDefault()
    const mappedData = { ...registerForm, cgpa: parseFloat(registerForm.cgpa) }
    try {
      await apiCall('/auth/register', 'POST', mappedData)
      setRegisterAlert({ type: 'success', msg: 'Registration successful! Redirecting to login...' })
      setRegisterForm({ name: '', email: '', password: '', phone: '', department: '', cgpa: '', skills: '' })
      setTimeout(() => showSection('studentLogin'), 1500)
    } catch (error) {
      setRegisterAlert({ type: 'error', msg: error.message })
    }
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('currentUser')
    setToken(null)
    setCurrentUser(null)
    showSection('home')
  }

  const loadStudentProfile = async () => {
    try {
      const profile = await apiCall('/students/profile', 'GET')
      setCurrentUser(prev => ({ ...prev, ...profile }))
      setProfileEditForm({ phone: profile.phone || '', cgpa: profile.cgpa || '', skills: profile.skills || '' })
    } catch (error) {
      console.error('Error loading profile context:', error)
    }
  }

  const handleUpdateProfile = async (e) => {
    e.preventDefault()
    try {
      const updated = await apiCall('/students/profile', 'PUT', {
        phone: profileEditForm.phone,
        cgpa: parseFloat(profileEditForm.cgpa),
        skills: profileEditForm.skills
      })
      setCurrentUser(prev => ({ ...prev, ...updated }))
      localStorage.setItem('currentUser', JSON.stringify({ ...currentUser, ...updated }))
      toggleModal('editProfile', false)
      alert('Profile updated successfully!')
    } catch (error) {
      alert('Error updating profile context: ' + error.message)
    }
  }

  const loadMyApplications = async () => {
    try {
      const myApps = await apiCall('/applications/my', 'GET')
      setApplications(myApps)
    } catch (error) {
      console.error('Error loading application listings:', error)
    }
  }

  const loadJobListings = async () => {
    try {
      let url = '/jobs?'
      if (jobSearch) url += `search=${encodeURIComponent(jobSearch)}&`
      if (jobTypeFilter) url += `type=${encodeURIComponent(jobTypeFilter)}&`
      const jobsData = await apiCall(url, 'GET')
      setJobs(jobsData)
    } catch (error) {
      console.error('Error scanning jobs directory:', error)
    }
  }

  useEffect(() => {
    if (activeSection === 'studentDashboard' && activeStudentSection === 'jobs') {
      loadJobListings()
    }
  }, [jobSearch, jobTypeFilter])

  const openApplyModal = (job) => {
    if (!currentUser || currentUser.role !== 'student') {
      alert('Please login as a student to apply.')
      return
    }
    setSelectedJob(job)
    setApplyInfo('')
    toggleModal('apply', true)
  }

  const handleSubmitApplication = async (e) => {
    e.preventDefault()
    const appData = {
      jobId: selectedJob.id || selectedJob._id,
      company: selectedJob.company,
      position: selectedJob.position,
      ctc: parseFloat(selectedJob.salary),
      info: applyInfo
    }
    try {
      await apiCall('/applications', 'POST', appData)
      toggleModal('apply', false)
      alert('Application submitted successfully!')
      loadMyApplications()
    } catch (error) {
      alert('Error processing application: ' + error.message)
    }
  }

  const loadMyInterviews = async () => {
    try {
      const interviewsData = await apiCall('/interviews/my', 'GET')
      setInterviews(interviewsData)
    } catch (error) {
      console.error('Error parsing individual interviews:', error)
    }
  }

  const loadMyDocuments = () => {
    const storedDocs = JSON.parse(localStorage.getItem('documents')) || []
    const myDocs = storedDocs.filter(doc => doc.studentId === currentUser?.id || doc.studentId === currentUser?._id)
    setDocuments(myDocs)
  }

  const handleUploadDocument = (e) => {
    const file = e.target.files[0]
    if (file && currentUser) {
      const storedDocs = JSON.parse(localStorage.getItem('documents')) || []
      const doc = {
        id: Date.now().toString(),
        studentId: currentUser.id || currentUser._id,
        name: file.name,
        type: file.type,
        uploadDate: new Date().toISOString()
      }
      storedDocs.push(doc)
      localStorage.setItem('documents', JSON.stringify(storedDocs))
      loadMyDocuments()
      alert('Document uploaded successfully!')
    }
    e.target.value = ''
  }

  const handleDeleteDocument = (docId) => {
    if (window.confirm('Confirm deletion of this file asset?')) {
      let storedDocs = JSON.parse(localStorage.getItem('documents')) || []
      storedDocs = storedDocs.filter(doc => doc.id !== docId)
      localStorage.setItem('documents', JSON.stringify(storedDocs))
      loadMyDocuments()
      alert('Document deleted.')
    }
  }

  const loadAllStudents = async () => {
    try {
      let url = '/students/search?'
      if (studentSearch) url += `search=${encodeURIComponent(studentSearch)}&`
      if (deptFilter) url += `department=${encodeURIComponent(deptFilter)}&`
      const studentsData = await apiCall(url, 'GET')
      setStudents(studentsData)
    } catch (error) {
      console.error('Failed student database scan:', error)
    }
  }

  useEffect(() => {
    if (activeSection === 'adminDashboard' && activeAdminSection === 'students') {
      loadAllStudents()
    }
  }, [studentSearch, deptFilter])

  const loadAllApplications = async () => {
    try {
      let url = '/applications?'
      if (appSearch) url += `search=${encodeURIComponent(appSearch)}&`
      if (statusFilter) url += `status=${encodeURIComponent(statusFilter)}&`
      const applicationsData = await apiCall(url, 'GET')
      setApplications(applicationsData)
      
      const studentsData = await apiCall('/students', 'GET')
      setStudents(studentsData)
    } catch (error) {
      console.error('Failed evaluating pipeline applications state:', error)
    }
  }

  useEffect(() => {
    if (activeSection === 'adminDashboard' && activeAdminSection === 'applications') {
      loadAllApplications()
    }
  }, [appSearch, statusFilter])

  const handleUpdateStatus = async (appId, targetStatus) => {
    try {
      if (!appId) return alert('Reference assignment error.')
      await apiCall(`/applications/${appId}/status`, 'PUT', { status: targetStatus })
      alert(`Application updated to: ${targetStatus}!`)
      loadAllApplications()
    } catch (error) {
      alert('Pipeline execution error: ' + error.message)
    }
  }

  const loadJobPostings = async () => {
    try {
      const jobsData = await apiCall('/jobs', 'GET')
      setJobs(jobsData)
    } catch (error) {
      console.error('Failed reading job listings:', error)
    }
  }

  const handleAddNewJob = async (e) => {
    e.preventDefault()
    const formatted = { ...newJobForm, salary: parseFloat(newJobForm.salary) }
    try {
      await apiCall('/jobs', 'POST', formatted)
      toggleModal('addJob', false)
      alert('Placement opportunity initialized!')
      loadJobPostings()
      setNewJobForm({ company: '', position: '', type: 'Full-time', location: '', salary: '', description: '', requirements: '', deadline: '' })
    } catch (error) {
      alert('Failed saving placement layout: ' + error.message)
    }
  }

  const handleDeleteJob = async (jobId) => {
    if (!jobId) return
    if (window.confirm('Delete placement requisition permanently?')) {
      try {
        await apiCall(`/jobs/${jobId}`, 'DELETE')
        loadJobPostings()
        alert('Job removed successfully.')
      } catch (error) {
        alert('Error purging active placement: ' + error.message)
      }
    }
  }

  const loadAllInterviews = async () => {
    try {
      const interviewsData = await apiCall('/interviews', 'GET')
      setInterviews(interviewsData)
      const apps = await apiCall('/applications', 'GET')
      setApplications(apps)
      const studs = await apiCall('/students', 'GET')
      setStudents(studs)
    } catch (error) {
      console.error('Error generating calendar scheduling:', error)
    }
  }

  const openScheduleInterviewModal = async () => {
    try {
      const applicationsData = await apiCall('/applications', 'GET')
      const targets = applicationsData.filter(app => app.status === 'pending' || app.status === 'scheduled')
      setPendingApps(targets)
      
      if (targets.length === 0) {
        alert('No candidates matching pending status criteria found.')
        return
      }
      
      const studentsData = await apiCall('/students', 'GET')
      setStudents(studentsData)
      setSelectedAppId(targets[0].id || targets[0]._id)
      toggleModal('schedule', true)
    } catch (error) {
      alert('Failed checking application grids: ' + error.message)
    }
  }

  const handleScheduleInterview = async (e) => {
    e.preventDefault()
    if (!selectedAppId) return alert('Invalid candidate reference logic.')
    
    const contextBody = {
      applicationId: selectedAppId,
      date: scheduleForm.date,
      time: scheduleForm.time,
      location: scheduleForm.location,
      round: scheduleForm.round
    }
    
    try {
      await apiCall('/interviews', 'POST', contextBody)
      toggleModal('schedule', false)
      alert('Interview scheduled successfully!')
      loadAllInterviews()
      setScheduleForm({ date: '', time: '', location: '', round: 'Technical Round 1' })
    } catch (error) {
      alert('Error saving interface scheduler data: ' + error.message)
    }
  }

  const handleDeleteInterview = async (interviewId) => {
    if (window.confirm('Purge interview session index completely?')) {
      try {
        await apiCall(`/interviews/${interviewId}`, 'DELETE')
        loadAllInterviews()
        alert('Session deleted.')
      } catch (error) {
        alert('Failed sequence on calendar drop: ' + error.message)
      }
    }
  }

  const getReportingMetrics = () => {
    const placedCount = applications.filter(a => a.status === 'selected').length
    const deptStats = {}
    
    students.forEach(s => {
      if (!s.department) return
      const sId = s.id || s._id
      if (!deptStats[s.department]) {
        deptStats[s.department] = { total: 0, placed: 0 }
      }
      deptStats[s.department].total++
      if (applications.some(a => a.studentId === sId && a.status === 'selected')) {
        deptStats[s.department].placed++
      }
    })

    return {
      totalStudents: students.length,
      totalApplications: applications.length,
      pending: applications.filter(a => a.status === 'pending').length,
      scheduled: applications.filter(a => a.status === 'scheduled').length,
      selected: placedCount,
      rejected: applications.filter(a => a.status === 'rejected').length,
      deptStats
    }
  }

  const handleSendChatMessage = async (e) => {
    e.preventDefault()
    if (!chatInput.trim()) return
    
    const userMsg = { sender: 'user', text: chatInput }
    setChatMessages(prev => [...prev, userMsg])
    const promptValue = chatInput
    setChatInput('')

    try {
      const response = await apiCall('/chatbot', 'POST', { message: promptValue })
      setChatMessages(prev => [...prev, { sender: 'bot', text: response.response }])
    } catch (error) {
      setChatMessages(prev => [...prev, { sender: 'bot', text: 'Encountered a runtime processing mismatch checking assistant engines.' }])
    }
  }

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatMessages])

  const handleStartAssessment = (category) => {
    setCurrentAssessment({ category, answers: {} })
    setAssessmentResult(null)
  }

  const handleSelectOption = (qIndex, optIndex) => {
    setCurrentAssessment(prev => ({
      ...prev,
      answers: { ...prev.answers, [qIndex]: optIndex }
    }))
  }

  const handleSubmitAssessment = () => {
    const questions = QUESTIONS_BANK[currentAssessment.category]
    let correct = 0
    let incorrect = 0

    questions.forEach((q, idx) => {
      if (currentAssessment.answers[idx] === q.answer) {
        correct++
      } else {
        incorrect++
      }
    })

    setAssessmentResult({
      score: correct,
      total: questions.length,
      percentage: (correct / questions.length) * 100,
      data: {
        labels: ['Correct', 'Wrong'],
        datasets: [{
          data: [correct, incorrect],
          backgroundColor: ['#4caf50', '#f44336'],
          borderColor: ['#388e3c', '#d32f2f'],
          borderWidth: 1
        }]
      }
    })
  }

  useEffect(() => {
    if (token && currentUser) {
      if (currentUser.role === 'student') {
        setActiveSection('studentDashboard')
        showStudentSection('profile')
      } else if (currentUser.role === 'admin') {
        setActiveSection('adminDashboard')
        showAdminSection('students')
      }
    }
  }, [])

  const metrics = getReportingMetrics()

  return (
    <div className="container">
      <div className="header">
        <h1>🎓 University Placement Management System</h1>
        <div className="nav-buttons">
          {activeSection !== 'home' && <button className="btn btn-primary" onClick={() => showSection('home')}>Home</button>}
          {currentUser?.role === 'student' && activeSection !== 'studentDashboard' && <button className="btn btn-primary" onClick={() => { showSection('studentDashboard'); showStudentSection('profile'); }}>Student Dashboard</button>}
          {currentUser?.role === 'admin' && activeSection !== 'adminDashboard' && <button className="btn btn-primary" onClick={() => { showSection('adminDashboard'); showAdminSection('students'); }}>Admin Dashboard</button>}
          {currentUser && <button className="btn btn-danger" onClick={logout}>Logout</button>}
        </div>
      </div>

      <div className="content">
        {activeSection === 'home' && (
          <div className="section">
            <h2 style={{ color: 'var(--primary-pink)', marginBottom: '20px', textAlign: 'center' }}>Welcome to Placement Management System</h2>
            <p style={{ textAlign: 'center', marginBottom: '30px', fontSize: '18px' }}>A comprehensive platform connecting students with career opportunities</p>
            
            <div className="login-options">
              <div className="login-option" onClick={() => showSection('studentLogin')}>
                <h3>👨‍🎓 Student Login</h3>
                <p>Access your dashboard, apply for jobs, and track applications</p>
              </div>
              <div className="login-option" onClick={() => showSection('adminLogin')}>
                <h3>💼 Admin Login</h3>
                <p>Manage placements, students, and generate reports</p>
              </div>
            </div>
          </div>
        )}

        {activeSection === 'studentLogin' && (
          <div className="section">
            <h2 style={{ color: 'var(--primary-pink)', marginBottom: '20px' }}>Student Login</h2>
            {studentLoginAlert && <div className="alert alert-error">{studentLoginAlert}</div>}
            <form onSubmit={handleStudentLogin}>
              <div className="form-group">
                <label>Email</label>
                <input type="email" value={studentLoginForm.email} onChange={e => setStudentLoginForm(p => ({ ...p, email: e.target.value }))} required />
              </div>
              <div className="form-group">
                <label>Password</label>
                <input type="password" value={studentLoginForm.password} onChange={e => setStudentLoginForm(p => ({ ...p, password: e.target.value }))} required />
              </div>
              <button type="submit" className="btn btn-primary">Login</button>
            </form>
            <p style={{ marginTop: '15px', color: 'var(--text-light)' }}>
              Don't have an account? <a href="#" onClick={(e) => { e.preventDefault(); showSection('studentRegister'); }} style={{ color: 'var(--primary-pink)' }}>Register here</a>
            </p>
          </div>
        )}

        {activeSection === 'studentRegister' && (
          <div className="section">
            <h2 style={{ color: 'var(--primary-pink)', marginBottom: '20px' }}>Student Registration</h2>
            {registerAlert && <div className={`alert alert-${registerAlert.type}`}>{registerAlert.msg}</div>}
            <form onSubmit={handleRegisterStudent}>
              <div className="form-row">
                <div className="form-group">
                  <label>Full Name</label>
                  <input type="text" value={registerForm.name} onChange={e => setRegisterForm(p => ({ ...p, name: e.target.value }))} required />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input type="email" value={registerForm.email} onChange={e => setRegisterForm(p => ({ ...p, email: e.target.value }))} required />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Password</label>
                  <input type="password" value={registerForm.password} onChange={e => setRegisterForm(p => ({ ...p, password: e.target.value }))} required minLength="6" />
                </div>
                <div className="form-group">
                  <label>Phone</label>
                  <input type="tel" value={registerForm.phone} onChange={e => setRegisterForm(p => ({ ...p, phone: e.target.value }))} required pattern="[0-9]{10}" />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Department</label>
                  <select value={registerForm.department} onChange={e => setRegisterForm(p => ({ ...p, department: e.target.value }))} required>
                    <option value="">Select Department</option>
                    <option value="CSE">Computer Science</option>
                    <option value="ECE">Electronics</option>
                    <option value="MECH">Mechanical</option>
                    <option value="CIVIL">Civil</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>CGPA</label>
                  <input type="number" step="0.01" value={registerForm.cgpa} onChange={e => setRegisterForm(p => ({ ...p, cgpa: e.target.value }))} min="0" max="10" required />
                </div>
              </div>
              <div className="form-group">
                <label>Skills (comma-separated)</label>
                <input type="text" value={registerForm.skills} onChange={e => setRegisterForm(p => ({ ...p, skills: e.target.value }))} placeholder="Java, Python, SQL" required />
              </div>
              <button type="submit" className="btn btn-primary">Register</button>
            </form>
          </div>
        )}

        {activeSection === 'adminLogin' && (
          <div className="section">
            <h2 style={{ color: 'var(--primary-pink)', marginBottom: '20px' }}>Admin Login</h2>
            {adminLoginAlert && <div className="alert alert-error">{adminLoginAlert}</div>}
            <form onSubmit={handleAdminLogin}>
              <div className="form-group">
                <label>Email</label>
                <input type="email" value={adminLoginForm.email} onChange={e => setAdminLoginForm(p => ({ ...p, email: e.target.value }))} required />
              </div>
              <div className="form-group">
                <label>Password</label>
                <input type="password" value={adminLoginForm.password} onChange={e => setAdminLoginForm(p => ({ ...p, password: e.target.value }))} required />
              </div>
              <button type="submit" className="btn btn-primary">Login</button>
            </form>
          </div>
        )}

        {activeSection === 'studentDashboard' && (
          <div className="section">
            <div className="user-info">
              <h3>Welcome, <span>{currentUser?.name || ''}</span>!</h3>
              <p>Email: {currentUser?.email || ''} | Department: {currentUser?.department || ''}</p>
            </div>
            
            <div className="nav-buttons" style={{ marginBottom: '20px' }}>
              <button className={`btn ${activeStudentSection === 'profile' ? 'btn-secondary' : 'btn-primary'}`} onClick={() => showStudentSection('profile')}>My Profile</button>
              <button className={`btn ${activeStudentSection === 'applications' ? 'btn-secondary' : 'btn-primary'}`} onClick={() => showStudentSection('applications')}>My Applications</button>
              <button className={`btn ${activeStudentSection === 'jobs' ? 'btn-secondary' : 'btn-primary'}`} onClick={() => showStudentSection('jobs')}>Job Listings</button>
              <button className={`btn ${activeStudentSection === 'interviews' ? 'btn-secondary' : 'btn-primary'}`} onClick={() => showStudentSection('interviews')}>Interviews</button>
              <button className={`btn ${activeStudentSection === 'documents' ? 'btn-secondary' : 'btn-primary'}`} onClick={() => showStudentSection('documents')}>Documents</button>
              <button className={`btn ${activeStudentSection === 'resources' ? 'btn-secondary' : 'btn-primary'}`} onClick={() => showStudentSection('resources')}>Training Resources</button>
            </div>

            {activeStudentSection === 'profile' && (
              <div className="student-section">
                <h3 style={{ color: 'var(--primary-pink)', marginBottom: '20px' }}>My Profile</h3>
                <div className="card">
                  <div className="card-info">
                    <div className="card-info-item"><strong>Name:</strong> {currentUser?.name}</div>
                    <div className="card-info-item"><strong>Email:</strong> {currentUser?.email}</div>
                    <div className="card-info-item"><strong>Phone:</strong> {currentUser?.phone}</div>
                    <div className="card-info-item"><strong>Department:</strong> {currentUser?.department}</div>
                    <div className="card-info-item"><strong>CGPA:</strong> {currentUser?.cgpa}</div>
                    <div className="card-info-item"><strong>Skills:</strong> {currentUser?.skills}</div>
                  </div>
                </div>
                <button className="btn btn-secondary" onClick={() => toggleModal('editProfile', true)}>Edit Profile</button>
              </div>
            )}

            {activeStudentSection === 'applications' && (
              <div className="student-section">
                <h3 style={{ color: 'var(--primary-pink)', marginBottom: '20px' }}>My Applications</h3>
                {applications.length === 0 ? <p>No applications found.</p> : applications.map(app => (
                  <div className="card" key={app.id || app._id}>
                    <h3>{app.company} - {app.position}</h3>
                    <div className="card-info">
                      <div className="card-info-item"><strong>CTC:</strong> {app.ctc} LPA</div>
                      <div className="card-info-item"><strong>Applied:</strong> {new Date(app.date).toLocaleDateString()}</div>
                      <div className="card-info-item"><strong>Status:</strong> <span className={`status-badge status-${app.status}`}>{app.status?.toUpperCase()}</span></div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeStudentSection === 'jobs' && (
              <div className="student-section">
                <h3 style={{ color: 'var(--primary-pink)', marginBottom: '20px' }}>Available Job Listings</h3>
                <div className="search-filter">
                  <input type="text" placeholder="Search by company or position..." value={jobSearch} onChange={e => setJobSearch(e.target.value)} />
                  <select value={jobTypeFilter} onChange={e => setJobTypeFilter(e.target.value)}>
                    <option value="">All Job Types</option>
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Internship">Internship</option>
                  </select>
                </div>
                {jobs.length === 0 ? <p>No openings listed right now.</p> : jobs.map(job => (
                  <div className="card" key={job.id || job._id}>
                    <h3>{job.company} - {job.position}</h3>
                    <div className="card-info">
                      <div className="card-info-item"><strong>Type:</strong> {job.type}</div>
                      <div className="card-info-item"><strong>Location:</strong> {job.location}</div>
                      <div className="card-info-item"><strong>Salary:</strong> {job.salary} LPA</div>
                      <div className="card-info-item"><strong>Deadline:</strong> {new Date(job.deadline).toLocaleDateString()}</div>
                    </div>
                    <p style={{ marginTop: '10px' }}><strong>Description:</strong> {job.description}</p>
                    <p style={{ marginTop: '5px' }}><strong>Requirements:</strong> {job.requirements}</p>
                    <button className="btn btn-primary" style={{ marginTop: '10px' }} onClick={() => openApplyModal(job)}>Apply Now</button>
                  </div>
                ))}
              </div>
            )}

            {activeStudentSection === 'interviews' && (
              <div className="student-section">
                <h3 style={{ color: 'var(--primary-pink)', marginBottom: '20px' }}>My Interviews</h3>
                {interviews.length === 0 ? <p>No interviews scheduled yet.</p> : interviews.map(interview => (
                  <div className="card" key={interview.id || interview._id}>
                    <h3>Interview - {interview.round}</h3>
                    <div className="card-info">
                      <div className="card-info-item"><strong>Date:</strong> {new Date(interview.date).toLocaleDateString()}</div>
                      <div className="card-info-item"><strong>Time:</strong> {interview.time}</div>
                      <div className="card-info-item"><strong>Location:</strong> {interview.location}</div>
                      <div className="card-info-item"><strong>Status:</strong> <span className={`status-badge status-${interview.status}`}>{interview.status?.toUpperCase()}</span></div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeStudentSection === 'documents' && (
              <div className="student-section">
                <h3 style={{ color: 'var(--primary-pink)', marginBottom: '20px' }}>My Documents</h3>
                <div className="file-upload" onClick={() => document.getElementById('fileInput').click()} style={{ border: '2px dashed #444', padding: '20px', textAlign: 'center', cursor: 'pointer', marginBottom: '20px' }}>
                  <input type="file" id="fileInput" style={{ display: 'none' }} onChange={handleUploadDocument} />
                  <p>📁 Click here to upload your Resume or Certificates</p>
                </div>
                <div className="file-list">
                  {documents.length === 0 ? <p>No documents uploaded yet.</p> : documents.map(doc => (
                    <div className="card" key={doc.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px' }}>
                      <div>
                        <strong>{doc.name}</strong>
                        <span style={{ color: 'var(--text-light)', fontSize: '12px', marginLeft: '10px' }}>{new Date(doc.uploadDate).toLocaleDateString()}</span>
                      </div>
                      <button className="btn btn-danger" onClick={() => handleDeleteDocument(doc.id)}>Delete</button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeStudentSection === 'resources' && (
              <div className="student-section">
                <h3 style={{ color: 'var(--primary-pink)', marginBottom: '20px' }}>Training & Resources</h3>
                <div className="card">
                  <h3>Resume Writing Guide</h3>
                  <button className="btn btn-primary" onClick={() => toggleModal('resume', true)}>AI Resume Assistant</button>
                </div>
                <div className="card">
                  <h3>Interview Preparation</h3>
                  <button className="btn btn-primary" onClick={() => toggleModal('resources', true)}>Interview Resources</button>
                </div>
                <div className="card">
                  <h3>Technical Skills Assessment</h3>
                  <button className="btn btn-primary" onClick={() => toggleModal('assessment', true)}>Take Assessment</button>
                </div>
              </div>
            )}
          </div>
        )}

        {activeSection === 'adminDashboard' && (
          <div className="section">
            <h2 style={{ color: 'var(--primary-pink)', marginBottom: '20px' }}>Admin Dashboard</h2>
            
            <div className="dashboard-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', marginBottom: '20px' }}>
              <div className="stat-card" style={{ background: '#2d2d2d', padding: '15px', borderRadius: '8px', textAlign: 'center' }}><h3>Total Students</h3><div className="number" style={{ fontSize: '24px', fontWeight: 'bold', color: 'var(--primary-pink)' }}>{metrics.totalStudents}</div></div>
              <div className="stat-card" style={{ background: '#2d2d2d', padding: '15px', borderRadius: '8px', textAlign: 'center' }}><h3>Active Applications</h3><div className="number" style={{ fontSize: '24px', fontWeight: 'bold', color: 'var(--primary-pink)' }}>{metrics.totalApplications}</div></div>
              <div className="stat-card" style={{ background: '#2d2d2d', padding: '15px', borderRadius: '8px', textAlign: 'center' }}><h3>Scheduled Interviews</h3><div className="number" style={{ fontSize: '24px', fontWeight: 'bold', color: 'var(--primary-pink)' }}>{metrics.scheduled}</div></div>
              <div className="stat-card" style={{ background: '#2d2d2d', padding: '15px', borderRadius: '8px', textAlign: 'center' }}><h3>Placements</h3><div className="number" style={{ fontSize: '24px', fontWeight: 'bold', color: 'var(--primary-pink)' }}>{metrics.selected}</div></div>
            </div>

            <div className="nav-buttons" style={{ marginBottom: '20px' }}>
              <button className={`btn ${activeAdminSection === 'students' ? 'btn-secondary' : 'btn-primary'}`} onClick={() => showAdminSection('students')}>Students</button>
              <button className={`btn ${activeAdminSection === 'applications' ? 'btn-secondary' : 'btn-primary'}`} onClick={() => showAdminSection('applications')}>Applications</button>
              <button className={`btn ${activeAdminSection === 'jobs' ? 'btn-secondary' : 'btn-primary'}`} onClick={() => showAdminSection('jobs')}>Job Postings</button>
              <button className={`btn ${activeAdminSection === 'interviews' ? 'btn-secondary' : 'btn-primary'}`} onClick={() => showAdminSection('interviews')}>Interviews</button>
              <button className={`btn ${activeAdminSection === 'reports' ? 'btn-secondary' : 'btn-primary'}`} onClick={() => showAdminSection('reports')}>Reports</button>
            </div>

            {activeAdminSection === 'students' && (
              <div className="admin-section">
                <h3 style={{ color: 'var(--primary-pink)', marginBottom: '20px' }}>Student Management</h3>
                {students.length === 0 ? <p>No records found.</p> : students.map(student => (
                  <div className="card" key={student.id || student._id}>
                    <h3>{student.name}</h3>
                    <div className="card-info">
                      <div className="card-info-item"><strong>Email:</strong> {student.email}</div>
                      <div className="card-info-item"><strong>Department:</strong> {student.department}</div>
                      <div className="card-info-item"><strong>CGPA:</strong> {student.cgpa}</div>
                      <div className="card-info-item"><strong>Skills:</strong> {student.skills}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeAdminSection === 'applications' && (
              <div className="admin-section">
                <h3 style={{ color: 'var(--primary-pink)', marginBottom: '20px' }}>Application Management</h3>
                {applications.length === 0 ? <p>No applications logged.</p> : applications.map(app => {
                  const matchingStudent = students.find(s => s.id === app.studentId || s._id === app.studentId)
                  const appId = app.id || app._id
                  return (
                    <div className="card" key={appId}>
                      <h3>{app.company} - {app.position}</h3>
                      <div className="card-info">
                        <div className="card-info-item"><strong>Student:</strong> {matchingStudent ? matchingStudent.name : 'Unknown'}</div>
                        <div className="card-info-item"><strong>Department:</strong> {matchingStudent ? matchingStudent.department : 'N/A'}</div>
                        <div className="card-info-item"><strong>CGPA:</strong> {matchingStudent ? matchingStudent.cgpa : 'N/A'}</div>
                        <div className="card-info-item"><strong>CTC:</strong> {app.ctc} LPA</div>
                        <div className="card-info-item"><strong>Applied:</strong> {new Date(app.date).toLocaleDateString()}</div>
                        <div className="card-info-item"><strong>Status:</strong> <span className={`status-badge status-${app.status}`}>{app.status?.toUpperCase()}</span></div>
                      </div>
                      <div style={{ marginTop: '15px', display: 'flex', gap: '10px' }}>
                        <button className="btn btn-primary btn-small" onClick={() => handleUpdateStatus(appId, 'scheduled')}>Schedule</button>
                        <button className="btn btn-secondary btn-small" onClick={() => handleUpdateStatus(appId, 'selected')}>Select</button>
                        <button className="btn btn-danger btn-small" onClick={() => handleUpdateStatus(appId, 'rejected')}>Reject</button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}

            {activeAdminSection === 'jobs' && (
              <div className="admin-section">
                <h3 style={{ color: 'var(--primary-pink)', marginBottom: '20px' }}>Job Postings Management</h3>
                <button className="btn btn-secondary" onClick={() => toggleModal('addJob', true)} style={{ marginBottom: '15px' }}>Add New Job</button>
                {jobs.length === 0 ? <p>No job postings available.</p> : jobs.map(job => {
                  const jobId = job.id || job._id
                  return (
                    <div className="card" key={jobId}>
                      <h3>{job.company} - {job.position}</h3>
                      <div className="card-info">
                        <div className="card-info-item"><strong>Type:</strong> {job.type}</div>
                        <div className="card-info-item"><strong>Location:</strong> {job.location}</div>
                        <div className="card-info-item"><strong>Salary:</strong> {job.salary} LPA</div>
                        <div className="card-info-item"><strong>Deadline:</strong> {new Date(job.deadline).toLocaleDateString()}</div>
                      </div>
                      <div style={{ marginTop: '15px' }}>
                        <button className="btn btn-danger btn-small" onClick={() => handleDeleteJob(jobId)}>Delete</button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}

            {activeAdminSection === 'interviews' && (
              <div className="admin-section">
                <h3 style={{ color: 'var(--primary-pink)', marginBottom: '20px' }}>Interview Management</h3>
                <button className="btn btn-secondary" onClick={openScheduleInterviewModal} style={{ marginBottom: '15px' }}>Schedule New Interview</button>
                {interviews.length === 0 ? <p>No sessions scheduled.</p> : interviews.map(interview => {
                  const associatedApp = applications.find(a => a.id === interview.applicationId || a._id === interview.applicationId)
                  const targetStudent = students.find(s => s.id === associatedApp?.studentId || s._id === associatedApp?.studentId)
                  const interviewId = interview.id || interview._id
                  return (
                    <div className="card" key={interviewId}>
                      <h3>{associatedApp ? associatedApp.company : 'Unknown'} - {associatedApp ? associatedApp.position : 'Unknown'}</h3>
                      <div className="card-info">
                        <div className="card-info-item"><strong>Student:</strong> {targetStudent ? targetStudent.name : 'Unknown'}</div>
                        <div className="card-info-item"><strong>Round:</strong> {interview.round}</div>
                        <div className="card-info-item"><strong>Date:</strong> {new Date(interview.date).toLocaleDateString()}</div>
                        <div className="card-info-item"><strong>Time:</strong> {interview.time}</div>
                        <div className="card-info-item"><strong>Location:</strong> {interview.location}</div>
                      </div>
                      <div style={{ marginTop: '15px' }}>
                        <button className="btn btn-danger btn-small" onClick={() => handleDeleteInterview(interviewId)}>Delete</button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}

            {activeAdminSection === 'reports' && (
              <div className="admin-section">
                <h3 style={{ color: 'var(--primary-pink)', marginBottom: '20px' }}>Placement Reports</h3>
                <div className="card">
                  <h3>Department Metrics Summary</h3>
                  {Object.keys(metrics.deptStats).length > 0 ? Object.keys(metrics.deptStats).map(dept => {
                    const d = metrics.deptStats[dept]
                    return (
                      <div key={dept} style={{ padding: '8px 0', borderBottom: '1px solid #333' }}>
                        <strong>{dept}</strong>: Placed {d.placed} / {d.total} total students
                      </div>
                    )
                  }) : <p>No records found.</p>}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modals Structure */}
      {modals.apply && selectedJob && (
        <div className="modal" style={{ display: 'block', position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.7)', zIndex: 999 }} onClick={() => toggleModal('apply', false)}>
          <div className="modal-content" style={{ background: '#222', maxWidth: '500px', margin: '10% auto', padding: '20px', borderRadius: '8px' }} onClick={e => e.stopPropagation()}>
            <span style={{ float: 'right', cursor: 'pointer', fontSize: '20px' }} onClick={() => toggleModal('apply', false)}>&times;</span>
            <h3 style={{ color: 'var(--primary-pink)' }}>Apply for Opening</h3>
            <form onSubmit={handleSubmitApplication}>
              <div className="form-group"><label>Company</label><input type="text" value={selectedJob.company} readOnly /></div>
              <div className="form-group"><label>Position</label><input type="text" value={selectedJob.position} readOnly /></div>
              <div className="form-group"><label>Additional Info</label><textarea value={applyInfo} onChange={e => setApplyInfo(e.target.value)} placeholder="Cover message..."></textarea></div>
              <button type="submit" className="btn btn-primary">Submit Requisition</button>
            </form>
          </div>
        </div>
      )}

      {modals.addJob && (
        <div className="modal" style={{ display: 'block', position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.7)', zIndex: 999 }} onClick={() => toggleModal('addJob', false)}>
          <div className="modal-content" style={{ background: '#222', maxWidth: '500px', margin: '5% auto', padding: '20px', borderRadius: '8px' }} onClick={e => e.stopPropagation()}>
            <span style={{ float: 'right', cursor: 'pointer', fontSize: '20px' }} onClick={() => toggleModal('addJob', false)}>&times;</span>
            <h3 style={{ color: 'var(--primary-pink)' }}>Create Job Requisition</h3>
            <form onSubmit={handleAddNewJob}>
              <div className="form-group"><label>Company Name</label><input type="text" value={newJobForm.company} onChange={e => setNewJobForm(p => ({ ...p, company: e.target.value }))} required /></div>
              <div className="form-group"><label>Position Title</label><input type="text" value={newJobForm.position} onChange={e => setNewJobForm(p => ({ ...p, position: e.target.value }))} required /></div>
              <div className="form-group"><label>Salary (LPA)</label><input type="number" step="0.1" value={newJobForm.salary} onChange={e => setNewJobForm(p => ({ ...p, salary: e.target.value }))} required /></div>
              <div className="form-group"><label>Location</label><input type="text" value={newJobForm.location} onChange={e => setNewJobForm(p => ({ ...p, location: e.target.value }))} required /></div>
              <div className="form-group"><label>Description</label><textarea value={newJobForm.description} onChange={e => setNewJobForm(p => ({ ...p, description: e.target.value }))} required /></div>
              <div className="form-group"><label>Requirements</label><textarea value={newJobForm.requirements} onChange={e => setNewJobForm(p => ({ ...p, requirements: e.target.value }))} required /></div>
              <div className="form-group"><label>Deadline</label><input type="date" value={newJobForm.deadline} onChange={e => setNewJobForm(p => ({ ...p, deadline: e.target.value }))} required /></div>
              <button type="submit" className="btn btn-primary">Publish Opening</button>
            </form>
          </div>
        </div>
      )}

      {modals.schedule && (
        <div className="modal" style={{ display: 'block', position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.7)', zIndex: 999 }} onClick={() => toggleModal('schedule', false)}>
          <div className="modal-content" style={{ background: '#222', maxWidth: '500px', margin: '10% auto', padding: '20px', borderRadius: '8px' }} onClick={e => e.stopPropagation()}>
            <span style={{ float: 'right', cursor: 'pointer', fontSize: '20px' }} onClick={() => toggleModal('schedule', false)}>&times;</span>
            <h3 style={{ color: 'var(--primary-pink)' }}>Schedule Candidate Interview</h3>
            <form onSubmit={handleScheduleInterview}>
              <div className="form-group">
                <label>Target Entry Pipeline</label>
                <select value={selectedAppId} onChange={e => setSelectedAppId(e.target.value)} required>
                  {pendingApps.map(app => {
                    const stud = students.find(s => s.id === app.studentId || s._id === app.studentId)
                    const appIndexId = app.id || app._id
                    return <option value={appIndexId} key={appIndexId}>{stud ? stud.name : 'Unknown'} - {app.company}</option>
                  })}
                </select>
              </div>
              <div className="form-group"><label>Date</label><input type="date" value={scheduleForm.date} onChange={e => setScheduleForm(p => ({ ...p, date: e.target.value }))} required /></div>
              <div className="form-group"><label>Time</label><input type="time" value={scheduleForm.time} onChange={e => setScheduleForm(p => ({ ...p, time: e.target.value }))} required /></div>
              <div className="form-group"><label>Location Link</label><input type="text" value={scheduleForm.location} onChange={e => setScheduleForm(p => ({ ...p, location: e.target.value }))} required /></div>
              <button type="submit" className="btn btn-primary">Book Route</button>
            </form>
          </div>
        </div>
      )}

      {modals.editProfile && (
        <div className="modal" style={{ display: 'block', position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.7)', zIndex: 999 }} onClick={() => toggleModal('editProfile', false)}>
          <div className="modal-content" style={{ background: '#222', maxWidth: '500px', margin: '10% auto', padding: '20px', borderRadius: '8px' }} onClick={e => e.stopPropagation()}>
            <span style={{ float: 'right', cursor: 'pointer', fontSize: '20px' }} onClick={() => toggleModal('editProfile', false)}>&times;</span>
            <h3 style={{ color: 'var(--primary-pink)' }}>Modify Custom Matrix</h3>
            <form onSubmit={handleUpdateProfile}>
              <div className="form-group"><label>Phone</label><input type="text" value={profileEditForm.phone} onChange={e => setProfileEditForm(p => ({ ...p, phone: e.target.value }))} /></div>
              <div className="form-group"><label>CGPA</label><input type="number" step="0.01" value={profileEditForm.cgpa} onChange={e => setProfileEditForm(p => ({ ...p, cgpa: e.target.value }))} /></div>
              <div className="form-group"><label>Skills</label><input type="text" value={profileEditForm.skills} onChange={e => setProfileEditForm(p => ({ ...p, skills: e.target.value }))} /></div>
              <button type="submit" className="btn btn-primary">Save Attributes</button>
            </form>
          </div>
        </div>
      )}

      {modals.resume && (
        <div className="modal" style={{ display: 'block', position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.7)', zIndex: 999 }} onClick={() => toggleModal('resume', false)}>
          <div className="modal-content" style={{ background: '#222', maxWidth: '500px', margin: '10% auto', padding: '20px', borderRadius: '8px' }} onClick={e => e.stopPropagation()}>
            <span style={{ float: 'right', cursor: 'pointer', fontSize: '20px' }} onClick={() => toggleModal('resume', false)}>&times;</span>
            <h3 style={{ color: 'var(--primary-pink)' }}>Virtual Resume Advisor</h3>
            <div className="chat-container" style={{ background: '#111', padding: '10px', height: '200px', overflowY: 'auto', marginBottom: '10px' }}>
              {chatMessages.map((m, idx) => <p key={idx}><strong>{m.sender.toUpperCase()}:</strong> {m.text}</p>)}
              <div ref={chatEndRef} />
            </div>
            <form onSubmit={handleSendChatMessage} style={{ display: 'flex', gap: '5px' }}>
              <input type="text" value={chatInput} onChange={e => setChatInput(e.target.value)} placeholder="Ask anything..." style={{ flex: 1 }} />
              <button className="btn btn-primary" type="submit">Send</button>
            </form>
          </div>
        </div>
      )}

      {modals.resources && (
        <div className="modal" style={{ display: 'block', position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.7)', zIndex: 999 }} onClick={() => toggleModal('resources', false)}>
          <div className="modal-content" style={{ background: '#222', maxWidth: '500px', margin: '10% auto', padding: '20px', borderRadius: '8px' }} onClick={e => e.stopPropagation()}>
            <span style={{ float: 'right', cursor: 'pointer', fontSize: '20px' }} onClick={() => toggleModal('resources', false)}>&times;</span>
            <h3 style={{ color: 'var(--primary-pink)' }}>Curated Track Portals</h3>
            <p>🔗 <a href="https://leetcode.com" target="_blank" rel="noreferrer">LeetCode System Exercises</a></p>
            <p>🔗 <a href="https://www.hackerrank.com" target="_blank" rel="noreferrer">HackerRank Verification Engine</a></p>
          </div>
        </div>
      )}

      {modals.assessment && (
        <div className="modal" style={{ display: 'block', position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.7)', zIndex: 999 }} onClick={() => toggleModal('assessment', false)}>
          <div className="modal-content" style={{ background: '#222', maxWidth: '600px', margin: '5% auto', padding: '20px', borderRadius: '8px', maxHeight: '80vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
            <span style={{ float: 'right', cursor: 'pointer', fontSize: '20px' }} onClick={() => toggleModal('assessment', false)}>&times;</span>
            <h3 style={{ color: 'var(--primary-pink)' }}>Sandbox Dynamic Diagnostics</h3>
            <div style={{ margin: '10px 0', display: 'flex', gap: '5px' }}>
              {Object.keys(QUESTIONS_BANK).map(cat => (
                <button className="btn btn-secondary btn-small" key={cat} onClick={() => handleStartAssessment(cat)}>{cat.toUpperCase()}</button>
              ))}
            </div>
            {currentAssessment && !assessmentResult && (
              <div>
                {QUESTIONS_BANK[currentAssessment.category].map((q, qIdx) => (
                  <div key={qIdx} style={{ marginBottom: '15px' }}>
                    <p><strong>Q{qIdx + 1}: {q.question}</strong></p>
                    {q.options.map((opt, oIdx) => (
                      <label key={oIdx} style={{ display: 'block', margin: '5px 0', cursor: 'pointer' }}>
                        <input type="radio" name={`q-${qIdx}`} checked={currentAssessment.answers[qIdx] === oIdx} onChange={() => handleSelectOption(qIdx, oIdx)} /> {opt}
                      </label>
                    ))}
                  </div>
                ))}
                <button className="btn btn-primary" onClick={handleSubmitAssessment}>Evaluate Execution Sandbox</button>
              </div>
            )}
            {assessmentResult && (
              <div style={{ textAlign: 'center', marginTop: '10px' }}>
                <h4>Score Card Results</h4>
                <p>Correct: {assessmentResult.score} / {assessmentResult.total}</p>
                <div style={{ width: '150px', height: '150px', margin: '0 auto' }}>
                  <Pie data={assessmentResult.data} />
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default App