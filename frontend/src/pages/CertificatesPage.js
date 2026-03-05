import React, { useEffect, useState } from 'react';
import api from '../services/api';

const CertificatesPage = () => {
  const [certificates, setCertificates] = useState([]);
  const [featuredCertificate, setFeaturedCertificate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [certAspect, setCertAspect] = useState(null);
  const [clipVars, setClipVars] = useState({ top: '0%', right: '0%', bottom: '0%', left: '0%' });

  useEffect(() => {
    fetchCertificates();
    // Listen for admin changes to auto-refresh
    const onStorage = (e) => {
      if (e.key === 'admin_change_ts') {
        fetchCertificates();
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const fetchCertificates = async () => {
    try {
      const response = await api.get('/certificates/');
      setCertificates(response.data);
      if (response.data.length > 0) {
        setFeaturedCertificate(response.data[0]);
      }
    } catch (error) {
      console.error('Error fetching certificates:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleThumbnailClick = (certificate) => {
    setFeaturedCertificate(certificate);
  };

  // Detect and store the intrinsic aspect ratio of the featured certificate image
  useEffect(() => {
    if (!featuredCertificate || !featuredCertificate.image) {
      setCertAspect(null);
      setClipVars({ top: '0%', right: '0%', bottom: '0%', left: '0%' });
      return;
    }
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      const w = img.naturalWidth || 0;
      const h = img.naturalHeight || 0;
      if (w > 0 && h > 0) {
        setCertAspect(w / h);
        // compute white border clip insets
        try {
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0);
          const { data } = ctx.getImageData(0, 0, w, h);
          const isNearWhite = (r, g, b, a) => {
            if (a < 8) return true; // transparent treat as white
            return r > 240 && g > 240 && b > 240; // threshold
          };
          let top = 0, bottom = h - 1, left = 0, right = w - 1;
          // scan top
          while (top < h) {
            let rowWhite = true;
            for (let x = 0; x < w; x++) {
              const i = (top * w + x) * 4;
              if (!isNearWhite(data[i], data[i + 1], data[i + 2], data[i + 3])) { rowWhite = false; break; }
            }
            if (!rowWhite) break; top++;
          }
          // scan bottom
          while (bottom >= 0) {
            let rowWhite = true;
            for (let x = 0; x < w; x++) {
              const i = (bottom * w + x) * 4;
              if (!isNearWhite(data[i], data[i + 1], data[i + 2], data[i + 3])) { rowWhite = false; break; }
            }
            if (!rowWhite) break; bottom--;
          }
          // scan left
          while (left < w) {
            let colWhite = true;
            for (let y = 0; y < h; y++) {
              const i = (y * w + left) * 4;
              if (!isNearWhite(data[i], data[i + 1], data[i + 2], data[i + 3])) { colWhite = false; break; }
            }
            if (!colWhite) break; left++;
          }
          // scan right
          while (right >= 0) {
            let colWhite = true;
            for (let y = 0; y < h; y++) {
              const i = (y * w + right) * 4;
              if (!isNearWhite(data[i], data[i + 1], data[i + 2], data[i + 3])) { colWhite = false; break; }
            }
            if (!colWhite) break; right--;
          }
          // sanity guard
          if (right > left && bottom > top) {
            const topPct = (top / h) * 100;
            const bottomPct = ((h - 1 - bottom) / h) * 100;
            const leftPct = (left / w) * 100;
            const rightPct = ((w - 1 - right) / w) * 100;
            // Use minimal clipping to preserve certificate content
            const epsRight = Math.min(2, rightPct * 0.1); // minimal right trim
            const epsBottom = Math.min(2, bottomPct * 0.1); // minimal bottom trim
            setClipVars({
              top: `${Math.max(0, topPct - epsRight).toFixed(2)}%`,
              right: `${Math.max(0, rightPct - epsRight).toFixed(2)}%`,
              bottom: `${Math.max(0, bottomPct - epsBottom).toFixed(2)}%`,
              left: `${Math.max(0, leftPct - epsRight).toFixed(2)}%`,
            });
          } else {
            setClipVars({ top: '0%', right: '0%', bottom: '0%', left: '0%' });
          }
        } catch (e) {
          setClipVars({ top: '0%', right: '0%', bottom: '0%', left: '0%' });
        }
      } else {
        setCertAspect(null);
        setClipVars({ top: '0%', right: '0%', bottom: '0%', left: '0%' });
      }
    };
    img.onerror = () => {
      if (!cancelled) {
        setCertAspect(null);
        setClipVars({ top: '0%', right: '0%', bottom: '0%', left: '0%' });
      }
    };
    img.src = featuredCertificate.image;
    return () => { cancelled = true; };
  }, [featuredCertificate]);

  if (loading) {
    return (
      <div className="page">
        <div className="container">
          <div style={{ textAlign: 'center', padding: '4rem 0' }}>
            <div style={{ color: '#4a5568', fontSize: '1.2rem' }}>Loading certificates...</div>
          </div>
        </div>
      </div>
    );
  }

  if (certificates.length === 0) {
    return (
      <div className="page">
        <div className="container">
          <div style={{ textAlign: 'center', padding: '4rem 0' }}>
            <div style={{ color: '#4a5568', fontSize: '1.2rem' }}>No certificates available</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="container">
        {featuredCertificate && (
          <div className="featured-section">
            <div
              className={`crystal-frame-wrap ${certAspect && certAspect < 1 ? 'portrait' : 'landscape'}`}
              style={{
                '--cert-aspect': certAspect && certAspect < 1 ? '3 / 4' : '22 / 17',
                '--clip-top': '0%',
                '--clip-right': '0%',
                '--clip-bottom': '0%',
                '--clip-left': '0%',
              }}
            >
              <img
                src={featuredCertificate.image}
                alt={featuredCertificate.title}
                className="crystal-cert-image"
                style={{
                  clipPath: 'none',
                  objectFit: 'contain',
                  objectPosition: 'center center',
                  width: '95%',
                  height: '95%',
                  margin: 'auto'
                }}
              />
              <img
                src={process.env.PUBLIC_URL + (certAspect && certAspect < 1 ? '/assets/crystal-frame-portrait.svg' : '/assets/crystal-frame.svg')}
                alt={certAspect && certAspect < 1 ? 'Blue diamond crystal frame (portrait)' : 'Blue diamond crystal frame (landscape)'}
                className="crystal-frame-overlay"
              />
            </div>
            <div className="featured-content">
              <h1 className="featured-title">{featuredCertificate.title}</h1>
              <p className="featured-description">{featuredCertificate.description}</p>
            </div>
          </div>
        )}

        {certificates.length > 1 && (
          <div className="thumbnails-section">
            <h2 className="thumbnails-title">All Certificates</h2>
            <div className="thumbnails-container">
              {certificates.map((certificate) => (
                <div
                  key={certificate.id}
                  className={`thumbnail ${featuredCertificate?.id === certificate.id ? 'active' : ''}`}
                  onClick={() => handleThumbnailClick(certificate)}
                >
                  <img
                    src={certificate.image}
                    alt={certificate.title}
                    className="thumbnail-image"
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

export default CertificatesPage;
