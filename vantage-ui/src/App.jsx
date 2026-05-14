import { useEffect, useState } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [jobs, setJobs] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [userSkills, setUserSkills] = useState('React, C#, .NET'); // 🧠 Default User Skills
  const [showForm, setShowForm] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  
  const [newJob, setNewJob] = useState({
    title: '', company: '', description: '', 
    requiredSkills: '', salaryRange: '', applyLink: ''
  });

  const fetchJobs = () => {
    axios.get('https://localhost:7107/api/jobs')
      .then(response => setJobs(response.data))
      .catch(error => console.error("Error loading jobs:", error));
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  // 🧹 Helper: Remove HTML tags (Cleanup function)
  const stripHtml = (html) => {
    let tmp = document.createElement("DIV");
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || "";
  }

  // 🧠 AI Logic: Calculate Match Score
  const calculateMatch = (job) => {
    if (!userSkills) return 0;
    const skills = userSkills.toLowerCase().split(',').map(s => s.trim());
    const jobText = (job.title + " " + job.description + " " + job.requiredSkills).toLowerCase();
    
    let matchCount = 0;
    skills.forEach(skill => {
      if(skill && jobText.includes(skill)) matchCount++;
    });

    // Simple Percentage Formula
    return Math.min(100, Math.round((matchCount / skills.length) * 100)); 
  }

  const handleInputChange = (e) => {
    setNewJob({ ...newJob, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    axios.post('https://localhost:7107/api/jobs', newJob)
      .then(() => {
        alert("🎉 Job Posted Successfully!");
        setShowForm(false);
        setNewJob({ title: '', company: '', description: '', requiredSkills: '', salaryRange: '', applyLink: '' });
        fetchJobs();
      })
      .catch(error => alert("Failed to post job. Check backend!"));
  };

  const handleDelete = (id) => {
    if(window.confirm("Are you sure you want to delete this job permanently?")) {
      axios.delete(`https://localhost:7107/api/jobs/${id}`)
        .then(() => {
          setJobs(jobs.filter(job => job.id !== id));
        })
        .catch(error => alert("Could not delete job."));
    }
  }

  // Filter Logic
  const filteredJobs = jobs.filter(job => 
    job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    job.company.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // 🔄 Sort by Match Score (High to Low)
  const sortedJobs = [...filteredJobs].sort((a, b) => calculateMatch(b) - calculateMatch(a));

  return (
    <div className="container">
      <nav style={{display: 'flex', justifyContent: 'flex-end', padding: '10px'}}>
        <button 
          onClick={() => setIsAdmin(!isAdmin)} 
          style={{
            background: isAdmin ? '#ef4444' : '#10b981',
            border: 'none', padding: '8px 16px', color: 'white', borderRadius: '20px', cursor: 'pointer', fontSize: '0.8rem'
          }}
        >
          {isAdmin ? '🔴 Exit Recruiter Mode' : '🟢 Recruiter Login'}
        </button>
      </nav>

      <header>
        <h1 className="header-title">Vantage</h1>
        <p className="header-subtitle">AI-Powered Job Aggregator 🚀</p>
        
        {/* 🧠 THE BRAIN: My Skills Input */}
        <div style={{maxWidth: '600px', margin: '0 auto 20px auto', background: 'rgba(255,255,255,0.05)', padding: '20px', borderRadius: '15px'}}>
          <label style={{display: 'block', marginBottom: '10px', color: '#a855f7', fontWeight: 'bold'}}>🧠 Your Skills (AI Matcher)</label>
          <input 
            type="text" 
            placeholder="e.g. React, Python, Java..." 
            className="input-field"
            style={{width: '95%'}}
            value={userSkills}
            onChange={(e) => setUserSkills(e.target.value)}
          />
        </div>

        {/* Search Bar */}
        <div style={{maxWidth: '500px', margin: '0 auto 30px auto'}}>
          <input 
            type="text" 
            placeholder="🔍 Filter jobs..." 
            className="input-field"
            style={{padding: '10px 20px', borderRadius: '50px', textAlign: 'center'}}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {isAdmin && (
          <div style={{textAlign: 'center', marginBottom: '40px'}}>
            <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
              {showForm ? "Close Form ✖" : "Post a New Job ➕"}
            </button>
          </div>
        )}
      </header>

      {/* Post Job Form */}
      {showForm && isAdmin && (
        <div className="form-container">
          <h2 style={{marginTop: 0, marginBottom: '20px'}}>📝 Create New Position</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <input name="title" placeholder="Job Title" className="input-field" onChange={handleInputChange} required />
              <input name="company" placeholder="Company Name" className="input-field" onChange={handleInputChange} required />
              <input name="salaryRange" placeholder="Salary" className="input-field" onChange={handleInputChange} required />
              <input name="requiredSkills" placeholder="Skills" className="input-field" onChange={handleInputChange} required />
            </div>
            <textarea name="description" placeholder="Description..." className="input-field" style={{marginTop: '15px', width: '96%', height: '80px'}} onChange={handleInputChange} required />
            <input name="applyLink" placeholder="Link" className="input-field" style={{marginTop: '15px', width: '96%'}} onChange={handleInputChange} required />
            <button type="submit" className="btn-primary" style={{marginTop: '20px', width: '100%'}}>🚀 Launch</button>
          </form>
        </div>
      )}

      <p style={{textAlign: 'center', color: '#94a3b8', marginBottom: '20px'}}>
        Showing {sortedJobs.length} Jobs
      </p>

      {/* Job Grid */}
      <div className="job-grid">
        {sortedJobs.map(job => {
          const matchScore = calculateMatch(job);
          return (
            <div key={job.id} className="job-card" style={{borderColor: matchScore > 50 ? '#10b981' : 'rgba(255,255,255,0.1)'}}>
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'start'}}>
                <span className="company-name">{job.company}</span>
                {/* 🔥 Match Score Badge */}
                {matchScore > 0 && (
                  <span style={{
                    background: matchScore > 70 ? '#10b981' : '#f59e0b',
                    color: 'white', padding: '4px 8px', borderRadius: '10px', fontSize: '0.8rem', fontWeight: 'bold'
                  }}>
                    {matchScore}% Match
                  </span>
                )}
                {isAdmin && (
                  <button onClick={() => handleDelete(job.id)} style={{background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer'}}>🗑️</button>
                )}
              </div>
              
              <h2 className="job-role">{job.title}</h2>
              
              <div className="tag-container">
                <span className="tag">💰 {job.salaryRange}</span>
                {job.requiredSkills.split(',').map((skill, index) => (
                  <span key={index} className="tag">⚡ {skill.trim()}</span>
                ))}
              </div>

              {/* 🧹 Cleaned Description */}
              <p style={{color: '#94a3b8', fontSize: '0.9rem', lineHeight: '1.5', height: '60px', overflow: 'hidden'}}>
                {stripHtml(job.description)}...
              </p>
              
              <a href={job.applyLink} target="_blank" rel="noreferrer" className="apply-btn">
                Apply Now
              </a>
            </div>
          )
        })}
      </div>
    </div>
  );
}

export default App;