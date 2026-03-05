import React, { useEffect, useState } from 'react';
import api from '../services/api';

const BadgesPage = () => {
  const [badges, setBadges] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBadges = async () => {
      try {
        const res = await api.get('/badges/');
        setBadges(Array.isArray(res.data) ? res.data : []);
      } catch (e) {
        console.error('Error fetching badges:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchBadges();

    const onStorage = (e) => {
      if (e.key === 'admin_change_ts') {
        fetchBadges();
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
            <div style={{ color: '#4a5568', fontSize: '1.2rem' }}>Loading badges...</div>
          </div>
        </div>
      </div>
    );
  }

  if (!badges.length) {
    return (
      <div className="page">
        <div className="container">
          <div style={{ textAlign: 'center', padding: '4rem 0' }}>
            <div style={{ color: '#4a5568', fontSize: '1.2rem' }}>No badges available</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="container">
        <div className="thumbnails-section">
          <h2 className="thumbnails-title">Badges</h2>
          <div className="badges-grid">
            {badges.map((badge) => (
              <div key={badge.id ?? `${badge.title}-${badge.image}`}
                   className="badge-card">
                <div className="badge-title" title={badge.title}>{badge.title}</div>
                <div className="badge-media">
                  <img src={badge.image} alt={badge.title} className="badge-image" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BadgesPage;
