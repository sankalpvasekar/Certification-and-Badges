import React, { useEffect, useState } from 'react';
import api from '../services/api';

const PhotosPage = () => {
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPhotos = async () => {
      try {
        const res = await api.get('/photos/');
        setPhotos(Array.isArray(res.data) ? res.data : []);
      } catch (e) {
        console.error('Error fetching photos:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchPhotos();

    const onStorage = (e) => {
      if (e.key === 'admin_change_ts') {
        fetchPhotos();
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  if (loading) {
    return (
      <div className="page">
        <div className="container">
          <div style={{ textAlign: 'center', padding: '4rem 0' }}>
            <div style={{ color: '#4a5568', fontSize: '1.2rem' }}>Loading photos...</div>
          </div>
        </div>
      </div>
    );
  }

  if (!photos.length) {
    return (
      <div className="page">
        <div className="container">
          <div style={{ textAlign: 'center', padding: '4rem 0' }}>
            <div style={{ color: '#4a5568', fontSize: '1.2rem' }}>No photos available</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="container">
        <div className="thumbnails-section">
          <h2 className="thumbnails-title">Photos</h2>
          <div className="badges-grid">
            {photos.map((p) => (
              <div key={p.id ?? p.image}
                   className="badge-card">
                <div className="badge-media">
                  <img src={p.image} alt="photo" className="badge-image" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PhotosPage;
