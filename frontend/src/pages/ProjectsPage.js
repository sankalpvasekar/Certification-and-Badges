import React, { useState, useEffect } from 'react';
import api from '../services/api';

const ProjectsPage = () => {
  const [projects, setProjects] = useState([]);
  const [featuredProject, setFeaturedProject] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProjects();
    // Listen for admin changes to auto-refresh
    const onStorage = (e) => {
      if (e.key === 'admin_change_ts') {
        fetchProjects();
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const fetchProjects = async () => {
    try {
      const response = await api.get('/projects/');
      setProjects(response.data);
      if (response.data.length > 0) {
        setFeaturedProject(response.data[0]);
      }
    } catch (error) {
      console.error('Error fetching projects:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleThumbnailClick = (project) => {
    setFeaturedProject(project);
  };

  const handleThumbLoaded = (videoEl) => {
    if (!videoEl) return;
    const dur = isFinite(videoEl.duration) && videoEl.duration > 0 ? videoEl.duration : 0;
    const start = 7;
    const end = Math.min(85, dur || 85);
    const target = dur === 0
      ? 0
      : dur < start
        ? dur * 0.5
        : (start + end) / 2;
    const onSeeked = () => {
      try { videoEl.pause(); } catch {}
      videoEl.removeEventListener('seeked', onSeeked);
    };
    videoEl.addEventListener('seeked', onSeeked);
    try {
      videoEl.currentTime = target;
    } catch {
      // some browsers need a small timeout
      setTimeout(() => { try { videoEl.currentTime = target; } catch {} }, 0);
    }
  };

  if (loading) {
    return (
      <div className="page">
        <div className="container">
          <div style={{ textAlign: 'center', padding: '4rem 0' }}>
            <div style={{ color: '#4a5568', fontSize: '1.2rem' }}>Loading projects...</div>
          </div>
        </div>
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <div className="page">
        <div className="container">
          <div style={{ textAlign: 'center', padding: '4rem 0' }}>
            <div style={{ color: '#4a5568', fontSize: '1.2rem' }}>No projects available</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="container">
        {featuredProject && (
          <div className="featured-section">
            <div className="featured-content">
              <h1 className="featured-title">{featuredProject.title}</h1>
              <p className="featured-description">{featuredProject.overview}</p>
              {featuredProject.tech_stack && featuredProject.tech_stack.length > 0 && (
                <div className="tech-stack">
                  {featuredProject.tech_stack.map((tech, index) => (
                    <span key={index} className="tech-tag">{tech}</span>
                  ))}
                </div>
              )}
            </div>
            <div className="crystal-frame-wrap project-frame">
              <video
                src={featuredProject.video}
                controls
                className="crystal-project-media"
              >
                Your browser does not support the video tag.
              </video>
              <img
                src={process.env.PUBLIC_URL + '/assets/crystal-frame.svg'}
                alt="Blue diamond crystal frame"
                className="crystal-frame-overlay"
              />
            </div>
          </div>
        )}

        {projects.length > 1 && (
          <div className="thumbnails-section">
            <h2 className="thumbnails-title">All Projects</h2>
            <div className="thumbnails-container">
              {projects.map((project) => (
                <div
                  key={project.id}
                  className={`thumbnail ${featuredProject?.id === project.id ? 'active' : ''}`}
                  onClick={() => handleThumbnailClick(project)}
                >
                  <video
                    src={project.video}
                    className="thumbnail-video"
                    muted
                    playsInline
                    preload="metadata"
                    onLoadedMetadata={(e) => handleThumbLoaded(e.currentTarget)}
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProjectsPage;
