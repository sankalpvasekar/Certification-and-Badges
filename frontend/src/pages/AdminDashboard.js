import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('certificates');
  const [certificates, setCertificates] = useState([]);
  const [projects, setProjects] = useState([]);
  const [badges, setBadges] = useState([]);
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Broadcast helper for cross-tab/page refresh
  const broadcastAdminChange = () => {
    try {
      localStorage.setItem('admin_change_ts', String(Date.now()));
    } catch (e) {
      // ignore storage errors
    }
  };

  const handlePhotoSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('image', photoForm.image);

      await api.post('/admin/photos/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      window.alert('Photo uploaded successfully');
      setPhotoForm({ image: null });
      fetchPhotos();
      broadcastAdminChange();
    } catch (error) {
      console.error('Error creating photo:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePhoto = async (id, image) => {
    const fileFrom = (u) => { try { const s = String(u || ''); return s.split('?')[0].split('#')[0].split('/').pop(); } catch { return undefined; } };
    const filename = fileFrom(image);
    if (id !== undefined && id !== null && id !== '') {
      if (window.confirm('Are you sure you want to delete this photo?')) {
        try {
          await api.delete(`/admin/photos/${id}/`);
          setPhotos((prev) => prev.filter((c) => c.id !== id));
          broadcastAdminChange();
          return;
        } catch (e) {
          console.error('Delete photo by id failed, will try filename if available:', id, e);
        }
      } else {
        return;
      }
    }
    if (filename) {
      if (window.confirm('Are you sure you want to delete this photo?')) {
        try {
          await api.delete(`/admin/photos/by-image/${encodeURIComponent(filename)}/`);
          setPhotos((prev) => prev.filter((c) => fileFrom(c.image) !== filename));
          broadcastAdminChange();
          return;
        } catch (e) {
          console.error('Delete photo by filename failed:', filename, e);
        }
      }
    }
    console.error('Unable to delete photo after all fallbacks', { id, image });
    window.alert('Delete failed. Please refresh the page and try again.');
  };

  const cleanupUnnamedBadges = async () => {
    if (!window.confirm('Delete all badges without a name?')) return;
    setLoading(true);
    try {
      await api.post('/admin/badges/cleanup-empty/', {});
      await fetchBadges();
      broadcastAdminChange();
      window.alert('Unnamed badges deleted');
    } catch (e) {
      console.error('Cleanup unnamed badges failed:', e);
      window.alert('Cleanup failed. Check console for details.');
    } finally {
      setLoading(false);
    }
  };

  const handleBadgeSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('title', badgeForm.title);
      formData.append('image', badgeForm.image);

      await api.post('/admin/badges/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      window.alert('Badge uploaded successfully');
      setBadgeForm({ title: '', image: null });
      fetchBadges();
      broadcastAdminChange();
    } catch (error) {
      console.error('Error creating badge:', error);
    } finally {
      setLoading(false);
    }
  };

  const startEditBadge = async (b) => {
    const newTitle = window.prompt('Update badge title:', b.title);
    if (newTitle === null) return;
    setLoading(true);
    const fileFrom = (u) => { try { const s = String(u || ''); return s.split('?')[0].split('#')[0].split('/').pop(); } catch { return undefined; } };
    try {
      let id = b && b.id;
      if (id === undefined || id === null || id === '') {
        const fresh = await fetchBadges();
        const targetFile = fileFrom(b?.image);
        const match = fresh.find((it) => {
          const sameT = it.title === b.title;
          const sameImg = (it.image && b?.image) ? (fileFrom(it.image) === targetFile) : false;
          return sameT || sameImg;
        });
        if (match && (match.id !== undefined && match.id !== null && match.id !== '')) {
          id = match.id;
        }
      }
      if (id !== undefined && id !== null && id !== '') {
        await api.patch(`/admin/badges/${id}/`, { title: newTitle });
      } else {
        const filename = fileFrom(b?.image);
        if (filename) {
          await api.patch(`/admin/badges/update-by-image/${encodeURIComponent(filename)}/`, { title: newTitle });
        } else {
          await api.patch('/admin/badges/update-by-meta/', {
            match_title: b.title,
            title: newTitle,
          });
        }
      }
      setBadges((prev) => prev.map((x) => {
        if (x.id !== undefined && x.id !== null && x.id === id) return { ...x, title: newTitle };
        if (x.title === b.title) return { ...x, title: newTitle };
        return x;
      }));
      broadcastAdminChange();
    } catch (error) {
      const status = error?.response?.status;
      const data = error?.response?.data;
      console.error('Error updating badge:', status, data, error);
      window.alert(`Update failed${status ? ` (status ${status})` : ''}. ${data ? JSON.stringify(data) : 'Check console for details.'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteBadgeById = async (id, image, title) => {
    const fileFrom = (u) => { try { const s = String(u || ''); return s.split('?')[0].split('#')[0].split('/').pop(); } catch { return undefined; } };
    const filename = fileFrom(image);
    if (id !== undefined && id !== null && id !== '') {
      if (window.confirm('Are you sure you want to delete this badge?')) {
        try {
          await api.delete(`/admin/badges/${id}/`);
          setBadges((prev) => prev.filter((c) => c.id !== id));
          broadcastAdminChange();
          return;
        } catch (e) {
          console.error('Delete badge by id failed, will try filename if available:', id, e);
        }
      } else {
        return;
      }
    }
    if (filename) {
      if (window.confirm('Are you sure you want to delete this badge?')) {
        try {
          await api.delete(`/admin/badges/by-image/${encodeURIComponent(filename)}/`);
          setBadges((prev) => prev.filter((c) => fileFrom(c.image) !== filename));
          broadcastAdminChange();
          return;
        } catch (e) {
          console.error('Delete badge by filename failed:', filename, e);
        }
      }
    }
    if (title) {
      if (window.confirm('Are you sure you want to delete this badge?')) {
        try {
          await api.post('/admin/badges/delete-by-meta/', { title });
          setBadges((prev) => prev.filter((c) => c.title !== title));
          broadcastAdminChange();
          return;
        } catch (e) {
          console.error('Delete badge by metadata failed:', { title }, e);
        }
      }
    }
    console.error('Unable to delete badge after all fallbacks', { id, image, title });
    window.alert('Delete failed. Please refresh the page and try again.');
  };

  // New explicit delete helpers: prefer id, else filename
  const handleDeleteCertificateById = async (id, image, title, description) => {
    const fileFrom = (u) => { try { const s = String(u || ''); return s.split('?')[0].split('#')[0].split('/').pop(); } catch { return undefined; } };
    const filename = fileFrom(image);
    if (id !== undefined && id !== null && id !== '') {
      if (window.confirm('Are you sure you want to delete this certificate?')) {
        try {
          await api.delete(`/admin/certificates/${id}/`);
          setCertificates((prev) => prev.filter((c) => c.id !== id));
          broadcastAdminChange();
          return;
        } catch (e) {
          console.error('Delete by id failed, will try filename if available:', id, e);
        }
      } else {
        return;
      }
    }
    if (filename) {
      if (window.confirm('Are you sure you want to delete this certificate?')) {
        try {
          await api.delete(`/admin/certificates/by-image/${encodeURIComponent(filename)}/`);
          setCertificates((prev) => prev.filter((c) => fileFrom(c.image) !== filename));
          broadcastAdminChange();
          return;
        } catch (e) {
          console.error('Delete by filename failed:', filename, e);
        }
      }
    }
    // Final fallback: delete by metadata
    if (title && description) {
      if (window.confirm('Are you sure you want to delete this certificate?')) {
        try {
          await api.post('/admin/certificates/delete-by-meta/', { title, description });
          setCertificates((prev) => prev.filter((c) => !(c.title === title && c.description === description)));
          broadcastAdminChange();
          return;
        } catch (e) {
          console.error('Delete by metadata failed for certificate:', { title, description }, e);
        }
      }
    }
    console.error('Unable to delete certificate after all fallbacks', { id, image, title, description });
    window.alert('Delete failed. Please refresh the page and try again.');
  };

  const handleDeleteProjectById = async (id, video, title, overview) => {
    const fileFrom = (u) => { try { const s = String(u || ''); return s.split('?')[0].split('#')[0].split('/').pop(); } catch { return undefined; } };
    const filename = fileFrom(video);
    if (id !== undefined && id !== null && id !== '') {
      if (window.confirm('Are you sure you want to delete this project?')) {
        try {
          await api.delete(`/admin/projects/${id}/`);
          setProjects((prev) => prev.filter((p) => p.id !== id));
          broadcastAdminChange();
          return;
        } catch (e) {
          console.error('Delete by id failed, will try filename if available:', id, e);
        }
      } else {
        return;
      }
    }
    if (filename) {
      if (window.confirm('Are you sure you want to delete this project?')) {
        try {
          await api.delete(`/admin/projects/by-video/${encodeURIComponent(filename)}/`);
          setProjects((prev) => prev.filter((p) => fileFrom(p.video) !== filename));
          broadcastAdminChange();
          return;
        } catch (e) {
          console.error('Delete by filename failed:', filename, e);
        }
      }
    }
    // Final fallback: delete by metadata
    if (title && overview) {
      if (window.confirm('Are you sure you want to delete this project?')) {
        try {
          await api.post('/admin/projects/delete-by-meta/', { title, overview });
          setProjects((prev) => prev.filter((p) => !(p.title === title && p.overview === overview)));
          broadcastAdminChange();
          return;
        } catch (e) {
          console.error('Delete by metadata failed for project:', { title, overview }, e);
        }
      }
    }
    console.error('Unable to delete project after all fallbacks', { id, video, title, overview });
    window.alert('Delete failed. Please refresh the page and try again.');
  };

  // Helper: robustly get PK from item
  const getItemId = (item) => {
    if (!item || typeof item !== 'object') return undefined;
    if (item.id !== undefined && item.id !== null) return item.id;
    if (item.pk !== undefined && item.pk !== null) return item.pk;
    if (item._id && typeof item._id === 'object' && item._id.$oid) return item._id.$oid;
    if (item._id) return item._id;
    return undefined;
  };

  const fileFrom = (u) => { try { const s = String(u || ''); return s.split('?')[0].split('#')[0].split('/').pop(); } catch { return undefined; } };

  const persistCertificatesOrder = async (list) => {
    const payload = list.map((c) => {
      const id = getItemId(c);
      if (id !== undefined && id !== null && id !== '') return { id };
      const fname = fileFrom(c?.image);
      if (fname) return { image_filename: fname };
      return { title: c?.title, description: c?.description };
    });
    await api.post('/admin/certificates/reorder/', payload);
  };

  const persistProjectsOrder = async (list) => {
    const payload = list.map((p) => {
      const id = getItemId(p);
      if (id !== undefined && id !== null && id !== '') return { id };
      const fname = fileFrom(p?.video);
      if (fname) return { video_filename: fname };
      return { title: p?.title, overview: p?.overview };
    });
    await api.post('/admin/projects/reorder/', payload);
  };

  const persistBadgesOrder = async (list) => {
    const payload = list.map((b) => {
      const id = getItemId(b);
      if (id !== undefined && id !== null && id !== '') return { id };
      const fname = fileFrom(b?.image);
      if (fname) return { image_filename: fname };
      return { title: b?.title };
    });
    await api.post('/admin/badges/reorder/', payload);
  };

  const persistPhotosOrder = async (list) => {
    const payload = list.map((p) => {
      const id = getItemId(p);
      if (id !== undefined && id !== null && id !== '') return { id };
      const fname = fileFrom(p?.image);
      if (fname) return { image_filename: fname };
      return {};
    });
    await api.post('/admin/photos/reorder/', payload);
  };

  const moveCertificate = async (index, direction) => {
    setCertificates((prev) => {
      const arr = [...prev];
      const newIndex = index + direction;
      if (newIndex < 0 || newIndex >= arr.length) return prev;
      const tmp = arr[index];
      arr[index] = arr[newIndex];
      arr[newIndex] = tmp;
      persistCertificatesOrder(arr).then(() => {
        broadcastAdminChange();
      }).catch((e) => {
        console.error('Reorder certificates failed:', e);
        window.alert('Reorder failed. Check console for details.');
      });
      return arr;
    });
  };

  const moveProject = async (index, direction) => {
    setProjects((prev) => {
      const arr = [...prev];
      const newIndex = index + direction;
      if (newIndex < 0 || newIndex >= arr.length) return prev;
      const tmp = arr[index];
      arr[index] = arr[newIndex];
      arr[newIndex] = tmp;
      persistProjectsOrder(arr).then(() => {
        broadcastAdminChange();
      }).catch((e) => {
        console.error('Reorder projects failed:', e);
        window.alert('Reorder failed. Check console for details.');
      });
      return arr;
    });
  };

  const moveBadge = async (index, direction) => {
    setBadges((prev) => {
      const arr = [...prev];
      const newIndex = index + direction;
      if (newIndex < 0 || newIndex >= arr.length) return prev;
      const tmp = arr[index];
      arr[index] = arr[newIndex];
      arr[newIndex] = tmp;
      persistBadgesOrder(arr).then(() => {
        broadcastAdminChange();
      }).catch((e) => {
        console.error('Reorder badges failed:', e);
        window.alert('Reorder failed. Check console for details.');
      });
      return arr;
    });
  };

  const movePhoto = async (index, direction) => {
    setPhotos((prev) => {
      const arr = [...prev];
      const newIndex = index + direction;
      if (newIndex < 0 || newIndex >= arr.length) return prev;
      const tmp = arr[index];
      arr[index] = arr[newIndex];
      arr[newIndex] = tmp;
      persistPhotosOrder(arr).then(() => {
        broadcastAdminChange();
      }).catch((e) => {
        console.error('Reorder photos failed:', e);
        window.alert('Reorder failed. Check console for details.');
      });
      return arr;
    });
  };

  // Certificate form state
  const [certificateForm, setCertificateForm] = useState({
    title: '',
    description: '',
    image: null
  });

  // Project form state
  const [projectForm, setProjectForm] = useState({
    title: '',
    overview: '',
    tech_stack: '',
    video: null
  });

  // Badge form state
  const [badgeForm, setBadgeForm] = useState({
    title: '',
    image: null,
  });

  // Photo form state (image only)
  const [photoForm, setPhotoForm] = useState({
    image: null,
  });

  // Edit state removed: using prompt-based edits now (no inline Save/Cancel)

  useEffect(() => {
    // Check if user is authenticated
    const token = localStorage.getItem('access_token');
    if (!token) {
      navigate('/secret-admin-access/');
      return;
    }

    fetchCertificates();
    fetchProjects();
    fetchBadges();
    fetchPhotos();
  }, [navigate]);

  const fetchCertificates = async () => {
    try {
      const response = await api.get('/certificates/');
      const list = Array.isArray(response.data) ? response.data : [];
      setCertificates(list);
      return list;
    } catch (error) {
      console.error('Error fetching certificates:', error);
      return [];
    }
  };

  const fetchProjects = async () => {
    try {
      const response = await api.get('/projects/');
      const list = Array.isArray(response.data) ? response.data : [];
      setProjects(list);
      return list;
    } catch (error) {
      console.error('Error fetching projects:', error);
      return [];
    }
  };

  const fetchBadges = async () => {
    try {
      const response = await api.get('/badges/');
      const list = Array.isArray(response.data) ? response.data : [];
      setBadges(list);
      return list;
    } catch (error) {
      console.error('Error fetching badges:', error);
      return [];
    }
  };

  const fetchPhotos = async () => {
    try {
      const response = await api.get('/photos/');
      const list = Array.isArray(response.data) ? response.data : [];
      setPhotos(list);
      return list;
    } catch (error) {
      console.error('Error fetching photos:', error);
      return [];
    }
  };

  const handleCertificateSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('title', certificateForm.title);
      formData.append('description', certificateForm.description);
      formData.append('image', certificateForm.image);

      await api.post('/admin/certificates/', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      window.alert('Certificate uploaded successfully');
      setCertificateForm({ title: '', description: '', image: null });
      fetchCertificates();
      broadcastAdminChange();
    } catch (error) {
      console.error('Error creating certificate:', error);
    } finally {
      setLoading(false);
    }
  };

  // Certificate edit handler (prompt-based, resolves id before PATCH; falls back to update-by-image/meta)
  const startEditCertificate = async (c) => {
    const newTitle = window.prompt('Update certificate title:', c.title);
    if (newTitle === null) return; // cancelled
    const newDesc = window.prompt('Update certificate description:', c.description);
    if (newDesc === null) return; // cancelled
    setLoading(true);
    const fileFrom = (u) => { try { const s = String(u || ''); return s.split('?')[0].split('#')[0].split('/').pop(); } catch { return undefined; } };
    try {
      let id = c && c.id;
      if (id === undefined || id === null || id === '') {
        // Resolve id by refetching and matching
        const fresh = await fetchCertificates();
        const targetFile = fileFrom(c?.image);
        const match = fresh.find((it) => {
          const sameTD = it.title === c.title && it.description === c.description;
          const sameImg = (it.image && c?.image) ? (fileFrom(it.image) === targetFile) : false;
          return sameTD || sameImg;
        });
        if (match && (match.id !== undefined && match.id !== null && match.id !== '')) {
          id = match.id;
        }
      }
      if (id !== undefined && id !== null && id !== '') {
        await api.patch(`/admin/certificates/${id}/`, { title: newTitle, description: newDesc });
      } else {
        // Try update-by-image
        const filename = fileFrom(c?.image);
        if (filename) {
          await api.patch(`/admin/certificates/update-by-image/${encodeURIComponent(filename)}/`, { title: newTitle, description: newDesc });
        } else {
          // Fallback: update-by-meta
          await api.patch('/admin/certificates/update-by-meta/', {
            match_title: c.title,
            match_description: c.description,
            title: newTitle,
            description: newDesc,
          });
        }
      }
      setCertificates((prev) => prev.map((x) => {
        if (x.id !== undefined && x.id !== null && x.id === id) return { ...x, title: newTitle, description: newDesc };
        if ((x.title === c.title) && (x.description === c.description)) return { ...x, title: newTitle, description: newDesc };
        return x;
      }));
      broadcastAdminChange();
    } catch (error) {
      const status = error?.response?.status;
      const data = error?.response?.data;
      console.error('Error updating certificate:', status, data, error);
      window.alert(`Update failed${status ? ` (status ${status})` : ''}. ${data ? JSON.stringify(data) : 'Check console for details.'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleProjectSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('title', projectForm.title);
      formData.append('overview', projectForm.overview);
      formData.append('tech_stack', JSON.stringify(projectForm.tech_stack.split(',').map(tech => tech.trim())));
      formData.append('video', projectForm.video);

      await api.post('/admin/projects/', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      window.alert('Project uploaded successfully');
      setProjectForm({ title: '', overview: '', tech_stack: '', video: null });
      fetchProjects();
      broadcastAdminChange();
    } catch (error) {
      console.error('Error creating project:', error);
    } finally {
      setLoading(false);
    }
  };

  // Project edit handler (prompt-based, resolves id before PATCH; falls back to update-by-video/meta)
  const startEditProject = async (p) => {
    const newTitle = window.prompt('Update project title:', p.title);
    if (newTitle === null) return;
    const newOverview = window.prompt('Update project overview:', p.overview);
    if (newOverview === null) return;
    const currentTech = Array.isArray(p.tech_stack) ? p.tech_stack.join(', ') : (p.tech_stack || '');
    const newTech = window.prompt('Update tech stack (comma-separated):', currentTech);
    if (newTech === null) return;
    const techList = newTech ? newTech.split(',').map(t => t.trim()).filter(Boolean) : [];
    setLoading(true);
    const fileFrom = (u) => { try { const s = String(u || ''); return s.split('?')[0].split('#')[0].split('/').pop(); } catch { return undefined; } };
    try {
      let id = p && p.id;
      if (id === undefined || id === null || id === '') {
        const fresh = await fetchProjects();
        const targetFile = fileFrom(p?.video);
        const match = fresh.find((it) => {
          const sameTO = it.title === p.title && it.overview === p.overview;
          const sameVid = (it.video && p?.video) ? (fileFrom(it.video) === targetFile) : false;
          return sameTO || sameVid;
        });
        if (match && (match.id !== undefined && match.id !== null && match.id !== '')) {
          id = match.id;
        }
      }
      if (id !== undefined && id !== null && id !== '') {
        await api.patch(`/admin/projects/${id}/`, { title: newTitle, overview: newOverview, tech_stack: techList });
      } else {
        // Try update-by-video
        const filename = fileFrom(p?.video);
        if (filename) {
          await api.patch(`/admin/projects/update-by-video/${encodeURIComponent(filename)}/`, { title: newTitle, overview: newOverview, tech_stack: techList });
        } else {
          // Fallback: update-by-meta
          await api.patch('/admin/projects/update-by-meta/', {
            match_title: p.title,
            match_overview: p.overview,
            title: newTitle,
            overview: newOverview,
            tech_stack: techList,
          });
        }
      }
      setProjects((prev) => prev.map((x) => {
        if (x.id !== undefined && x.id !== null && x.id === id) return { ...x, title: newTitle, overview: newOverview, tech_stack: techList };
        if ((x.title === p.title) && (x.overview === p.overview)) return { ...x, title: newTitle, overview: newOverview, tech_stack: techList };
        return x;
      }));
      broadcastAdminChange();
    } catch (error) {
      const status = error?.response?.status;
      const data = error?.response?.data;
      console.error('Error updating project:', status, data, error);
      window.alert(`Update failed${status ? ` (status ${status})` : ''}. ${data ? JSON.stringify(data) : 'Check console for details.'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCertificate = async (item) => {
    let id = getItemId(item);
    if (!id && id !== 0) {
      // Try to resolve by refetching to get fresh IDs
      const fresh = await fetchCertificates();
      // Derive filename from image url for robust matching
      const fileFrom = (u) => { try { const s = String(u || ''); return s.split('?')[0].split('#')[0].split('/').pop(); } catch { return undefined; } };
      const targetFile = fileFrom(item?.image);
      const match = fresh.find((c) => {
        const sameTitleDesc = c.title === item?.title && c.description === item?.description;
        const sameImage = (() => {
          if (!c.image || !item?.image) return false;
          const cf = fileFrom(c.image);
          return cf && targetFile ? String(c.image) === String(item.image) || String(cf) === String(targetFile) : false;
        })();
        return sameTitleDesc || sameImage;
      });
      if (match && match.id !== undefined && match.id !== null) {
        id = match.id;
      } else if (targetFile) {
        // Backend fallback: delete by image filename
        try {
          await api.delete(`/admin/certificates/by-image/${encodeURIComponent(targetFile)}/`);
          setCertificates((prev) => prev.filter((c) => {
            const cf = fileFrom(c.image);
            return cf !== targetFile;
          }));
          broadcastAdminChange();
          return; // Finished via filename route
        } catch (e) {
          console.error('Filename-based delete failed for certificate:', targetFile, e);
          window.alert('Delete failed. Check console for details.');
          return;
        }
      } else {
        console.error('Delete aborted: certificate id is missing or null. Item:', item);
        window.alert('Unable to delete: missing certificate ID. Please refresh and try again.');
        return;
      }
    }
    if (window.confirm('Are you sure you want to delete this certificate?')) {
      try {
        await api.delete(`/admin/certificates/${id}/`);
        // Optimistically remove from local state
        setCertificates((prev) => prev.filter((c) => c.id !== id));
        broadcastAdminChange();
      } catch (error) {
        console.error('Error deleting certificate:', error);
        window.alert('Delete failed. Check console for details.');
      }
    }
  };

  const handleDeleteProject = async (item) => {
    let id = getItemId(item);
    if (!id && id !== 0) {
      // Try to resolve by refetching to get fresh IDs
      const fresh = await fetchProjects();
      const fileFrom = (u) => { try { const s = String(u || ''); return s.split('?')[0].split('#')[0].split('/').pop(); } catch { return undefined; } };
      const targetFile = fileFrom(item?.video);
      const match = fresh.find((p) => {
        const sameTitleOverview = p.title === item?.title && p.overview === item?.overview;
        const sameVideo = (() => {
          if (!p.video || !item?.video) return false;
          const pf = fileFrom(p.video);
          return pf && targetFile ? String(p.video) === String(item.video) || String(pf) === String(targetFile) : false;
        })();
        return sameTitleOverview || sameVideo;
      });
      if (match && match.id !== undefined && match.id !== null) {
        id = match.id;
      } else if (targetFile) {
        // Backend fallback: delete by video filename
        try {
          await api.delete(`/admin/projects/by-video/${encodeURIComponent(targetFile)}/`);
          setProjects((prev) => prev.filter((p) => {
            const pf = fileFrom(p.video);
            return pf !== targetFile;
          }));
          broadcastAdminChange();
          return; // Finished via filename route
        } catch (e) {
          console.error('Filename-based delete failed for project:', targetFile, e);
          window.alert('Delete failed. Check console for details.');
          return;
        }
      } else {
        console.error('Delete aborted: project id is missing or null. Item:', item);
        window.alert('Unable to delete: missing project ID. Please refresh and try again.');
        return;
      }
    }
    if (window.confirm('Are you sure you want to delete this project?')) {
      try {
        await api.delete(`/admin/projects/${id}/`);
        // Optimistically remove from local state
        setProjects((prev) => prev.filter((p) => p.id !== id));
        broadcastAdminChange();
      } catch (error) {
        console.error('Error deleting project:', error);
        window.alert('Delete failed. Check console for details.');
      }
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    navigate('/secret-admin-access/');
  };

  return (
    <div className="admin-container">
      <div className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <h1 style={{ color: '#e0e0e0', fontSize: '2rem' }}>Admin Dashboard</h1>
          <button onClick={handleLogout} className="btn btn-danger">Logout</button>
        </div>

        <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
          <button
            className={`btn ${activeTab === 'certificates' ? '' : ''}`}
            onClick={() => setActiveTab('certificates')}
            style={{
              background: activeTab === 'certificates' ? 'linear-gradient(135deg, #4a5568, #2d3748)' : 'transparent',
              border: '1px solid #4a5568'
            }}
          >
            Manage Certificates
          </button>
          <button
            className={`btn ${activeTab === 'projects' ? '' : ''}`}
            onClick={() => setActiveTab('projects')}
            style={{
              background: activeTab === 'projects' ? 'linear-gradient(135deg, #4a5568, #2d3748)' : 'transparent',
              border: '1px solid #4a5568'
            }}
          >
            Manage Projects
          </button>
          <button
            className={`btn ${activeTab === 'badges' ? '' : ''}`}
            onClick={() => setActiveTab('badges')}
            style={{
              background: activeTab === 'badges' ? 'linear-gradient(135deg, #4a5568, #2d3748)' : 'transparent',
              border: '1px solid #4a5568'
            }}
          >
            Manage Badges
          </button>
          <button
            className={`btn ${activeTab === 'photos' ? '' : ''}`}
            onClick={() => setActiveTab('photos')}
            style={{
              background: activeTab === 'photos' ? 'linear-gradient(135deg, #4a5568, #2d3748)' : 'transparent',
              border: '1px solid #4a5568'
            }}
          >
            Manage Photos
          </button>
        </div>

        {activeTab === 'certificates' && (
          <div className="admin-form">
            <h2 style={{ color: '#e0e0e0', marginBottom: '2rem' }}>Add New Certificate</h2>
            <form onSubmit={handleCertificateSubmit}>
              <div className="admin-form-grid">
                <div>
                  <div className="form-group">
                    <label className="form-label">Certificate Title</label>
                    <input
                      type="text"
                      value={certificateForm.title}
                      onChange={(e) => setCertificateForm({ ...certificateForm, title: e.target.value })}
                      className="form-input"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Description</label>
                    <textarea
                      value={certificateForm.description}
                      onChange={(e) => setCertificateForm({ ...certificateForm, description: e.target.value })}
                      className="form-input form-textarea"
                      required
                    />
                  </div>
                </div>
                <div>
                  <div className="form-group">
                    <label className="form-label">Choose Image</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setCertificateForm({ ...certificateForm, image: e.target.files[0] })}
                      className="file-input"
                      id="certificate-image"
                      required
                    />
                    <label htmlFor="certificate-image" className="file-label">
                      Choose Image
                    </label>
                  </div>
                </div>
              </div>
              <button type="submit" className="btn" disabled={loading}>
                {loading ? 'Uploading...' : 'Upload Certificate'}
              </button>
            </form>

            <div className="admin-content-list">
              <h3 style={{ color: '#e0e0e0', marginBottom: '1rem' }}>Current Certificates</h3>
              {certificates.map((certificate, idx) => (
                <div key={(certificate.id ?? `${certificate.title}-${certificate.image}`) + '-' + (certificate.created_at || '')} className="content-item">
                  <div className="content-info">
                    <div className="content-title">{certificate.title}</div>
                    <div className="content-description">{certificate.description}</div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={() => moveCertificate(idx, -1)} className="btn" title="Move Up">↑</button>
                    <button onClick={() => moveCertificate(idx, 1)} className="btn" title="Move Down">↓</button>
                    <button onClick={() => startEditCertificate(certificate)} className="btn">Edit</button>
                    <button
                      onClick={() => handleDeleteCertificateById(certificate.id, certificate.image, certificate.title, certificate.description)}
                      className="btn btn-danger"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'projects' && (
          <div className="admin-form">
            <h2 style={{ color: '#e0e0e0', marginBottom: '2rem' }}>Add New Project</h2>
            <form onSubmit={handleProjectSubmit}>
              <div className="admin-form-grid">
                <div>
                  <div className="form-group">
                    <label className="form-label">Project Title</label>
                    <input
                      type="text"
                      value={projectForm.title}
                      onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                      className="form-input"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Overview</label>
                    <textarea
                      value={projectForm.overview}
                      onChange={(e) => setProjectForm({ ...projectForm, overview: e.target.value })}
                      className="form-input form-textarea"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Tech Stack (comma-separated)</label>
                    <input
                      type="text"
                      value={projectForm.tech_stack}
                      onChange={(e) => setProjectForm({ ...projectForm, tech_stack: e.target.value })}
                      className="form-input"
                      placeholder="React, Node.js, MongoDB"
                    />
                  </div>
                </div>
                <div>
                  <div className="form-group">
                    <label className="form-label">Choose Video</label>
                    <input
                      type="file"
                      accept="video/*"
                      onChange={(e) => setProjectForm({ ...projectForm, video: e.target.files[0] })}
                      className="file-input"
                      id="project-video"
                      required
                    />
                    <label htmlFor="project-video" className="file-label">
                      Choose Video
                    </label>
                  </div>
                </div>
              </div>
              <button type="submit" className="btn" disabled={loading}>
                {loading ? 'Uploading...' : 'Upload Project'}
              </button>
            </form>

            <div className="admin-content-list">
              <h3 style={{ color: '#e0e0e0', marginBottom: '1rem' }}>Current Projects</h3>
              {projects.map((project, idx) => (
                <div key={(project.id ?? `${project.title}-${project.video}`) + '-' + (project.created_at || '')} className="content-item">
                  <div className="content-info">
                    <div className="content-title">{project.title}</div>
                    <div className="content-description">{project.overview}</div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={() => moveProject(idx, -1)} className="btn" title="Move Up">↑</button>
                    <button onClick={() => moveProject(idx, 1)} className="btn" title="Move Down">↓</button>
                    <button onClick={() => startEditProject(project)} className="btn">Edit</button>
                    <button
                      onClick={() => handleDeleteProjectById(project.id, project.video, project.title, project.overview)}
                      className="btn btn-danger"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'badges' && (
          <div className="admin-form">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
              <h2 style={{ color: '#e0e0e0' }}>Add New Badge</h2>
              <button type="button" onClick={cleanupUnnamedBadges} className="btn btn-danger">Delete Unnamed Badges</button>
            </div>
            <form onSubmit={handleBadgeSubmit}>
              <div className="admin-form-grid">
                <div>
                  <div className="form-group">
                    <label className="form-label">Badge Title</label>
                    <input
                      type="text"
                      value={badgeForm.title}
                      onChange={(e) => setBadgeForm({ ...badgeForm, title: e.target.value })}
                      className="form-input"
                      required
                    />
                  </div>
                </div>
                <div>
                  <div className="form-group">
                    <label className="form-label">Choose Image</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setBadgeForm({ ...badgeForm, image: e.target.files[0] })}
                      className="file-input"
                      id="badge-image"
                      required
                    />
                    <label htmlFor="badge-image" className="file-label">
                      Choose Image
                    </label>
                  </div>
                </div>
              </div>
              <button type="submit" className="btn" disabled={loading}>
                {loading ? 'Uploading...' : 'Upload Badge'}
              </button>
            </form>

            <div className="admin-content-list">
              <h3 style={{ color: '#e0e0e0', marginBottom: '1rem' }}>Current Badges</h3>
              {badges.map((badge, idx) => (
                <div key={(badge.id ?? `${badge.title}-${badge.image}`) + '-' + (badge.created_at || '')} className="content-item">
                  <div className="content-info">
                    <div className="content-title">{badge.title}</div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={() => moveBadge(idx, -1)} className="btn" title="Move Up">↑</button>
                    <button onClick={() => moveBadge(idx, 1)} className="btn" title="Move Down">↓</button>
                    <button onClick={() => startEditBadge(badge)} className="btn">Edit</button>
                    <button
                      onClick={() => handleDeleteBadgeById(badge.id, badge.image, badge.title)}
                      className="btn btn-danger"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'photos' && (
          <div className="admin-form">
            <h2 style={{ color: '#e0e0e0', marginBottom: '2rem' }}>Add New Photo</h2>
            <form onSubmit={handlePhotoSubmit}>
              <div className="admin-form-grid">
                <div>
                  <div className="form-group">
                    <label className="form-label">Choose Image</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setPhotoForm({ image: e.target.files[0] })}
                      className="file-input"
                      id="photo-image"
                      required
                    />
                    <label htmlFor="photo-image" className="file-label">
                      Choose Image
                    </label>
                  </div>
                </div>
              </div>
              <button type="submit" className="btn" disabled={loading}>
                {loading ? 'Uploading...' : 'Upload Photo'}
              </button>
            </form>

            <div className="admin-content-list">
              <h3 style={{ color: '#e0e0e0', marginBottom: '1rem' }}>Current Photos</h3>
              {photos.map((p, idx) => (
                <div key={(p.id ?? p.image) + '-' + (p.created_at || '')} className="content-item">
                  <div className="content-info">
                    <div className="content-title">{p.image?.split('/').pop()}</div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={() => movePhoto(idx, -1)} className="btn" title="Move Up">↑</button>
                    <button onClick={() => movePhoto(idx, 1)} className="btn" title="Move Down">↓</button>
                    <button
                      onClick={() => handleDeletePhoto(p.id, p.image)}
                      className="btn btn-danger"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
