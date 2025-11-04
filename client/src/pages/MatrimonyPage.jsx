// src/pages/MatrimonyPage.jsx
import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

// Small presentational card
const MatrimonyCard = ({ profile }) => {
  const placeholderImage = 'https://placehold.co/200x200/D6AF36/2E2E2E?text=Profile';

  // ✅ FIX: Ensure image base URL works even if api.defaults.baseURL includes '/api'
  const imageBase = api.defaults.baseURL?.replace('/api', '') || 'http://localhost:5000';
  const imageUrl = profile.profilePhotoUrl
    ? `${imageBase}${profile.profilePhotoUrl}`
    : placeholderImage;

  return (
    <div className="col-lg-3 col-md-4 col-sm-6 mb-4">
      <div className="matrimony-card h-100 text-center p-3" style={{ borderRadius: '1rem' }}>
        <img
          src={imageUrl}
          alt={profile.fullName}
          className="profile-photo-circular mb-3"
          style={{ width: 150, height: 150, objectFit: 'cover', margin: '0 auto' }}
          onError={(e) => { e.target.src = placeholderImage; }}
        />
        <div className="card-body p-0">
          <h5 className="card-title fw-bold mb-1">{profile.fullName}</h5>
          <small className="text-muted d-block mb-1">{profile.age} • {profile.gender}</small>
          <small className="text-muted d-block mb-2">{profile.currentResidence || profile.city || '—'}</small>
          <p className="text-muted mb-3">{profile.education || profile.occupation || ''}</p>
          <Link to={`/matrimony/${profile.id}`} className="btn btn-outline-primary btn-sm">View Profile</Link>
        </div>
      </div>
    </div>
  );
};

const ageRanges = [
  { id: 'any', label: 'Any' },
  { id: '18-24', label: '18 - 24', min: 18, max: 24 },
  { id: '25-30', label: '25 - 30', min: 25, max: 30 },
  { id: '31-40', label: '31 - 40', min: 31, max: 40 },
  { id: '41-50', label: '41 - 50', min: 41, max: 50 },
  { id: '50+', label: '50+', min: 51 }
];

const MatrimonyPage = () => {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  // Filter states
  const [query, setQuery] = useState('');
  const [gender, setGender] = useState('All');
  const [city, setCity] = useState('');
  const [ageRange, setAgeRange] = useState('any');

  // Fetch profiles once
  useEffect(() => {
    let mounted = true;
    const fetchProfiles = async () => {
      try {
        setLoading(true);
        const { data } = await api.get('/matrimony/profiles');
        if (!mounted) return;
        setProfiles(data);
      } catch (err) {
        console.error('Failed to fetch profiles', err);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    fetchProfiles();
    return () => { mounted = false; };
  }, []);

  // Derived filtered list
  const filtered = useMemo(() => {
    if (!profiles) return [];
    return profiles.filter(p => {
      // Exclude the requesting user's own profile (optional)
      // if (currentUser && p.userId === currentUser.uid) return false;

      const q = query.trim().toLowerCase();
      if (q) {
        const matchesName = (p.fullName || '').toLowerCase().includes(q);
        const matchesId = (p.id || '').toLowerCase().includes(q);
        if (!matchesName && !matchesId) return false;
      }

      if (gender !== 'All' && p.gender && p.gender !== gender) return false;

      if (city.trim()) {
        const cityLower = city.trim().toLowerCase();
        const pCity = ((p.currentResidence || p.city || '')).toLowerCase();
        if (!pCity.includes(cityLower)) return false;
      }

      if (ageRange !== 'any' && p.age != null) {
        const rangeDef = ageRanges.find(r => r.id === ageRange);
        if (rangeDef) {
          const age = Number(p.age);
          if (rangeDef.min && rangeDef.max && !(age >= rangeDef.min && age <= rangeDef.max)) return false;
          if (rangeDef.min && !rangeDef.max && !(age >= rangeDef.min)) return false;
        }
      }

      return true;
    });
  }, [profiles, query, gender, city, ageRange, currentUser]);

  const handleClear = () => {
    setQuery('');
    setGender('All');
    setCity('');
    setAgeRange('any');
  };

  if (!currentUser) {
    return (
      <main className="container py-5">
        <div className="text-center form-card shadow fade-in">
          <h2 className="fw-bold">Members only</h2>
          <p>Please log in to browse the matrimony profiles.</p>
          <button className="btn btn-primary" onClick={() => navigate('/login')}>Log in</button>
        </div>
      </main>
    );
  }

  if (loading) {
    return <div className="text-center py-5">Loading profiles...</div>;
  }

  return (
    <div className="fade-in-slide-up content-container">
      {/* Hero */}
      <section className="matrimony-hero-banner mb-4 text-center">
        <h1 className="display-4 fw-bold">💞 Kumbhar Samaj Matrimony</h1>
        <p className="fs-5 text-muted">Find your perfect match within our trusted community.</p>
        <div className="mt-3">
          <Link to="/create-profile" className="btn btn-primary btn-lg">Create Profile</Link>
        </div>
      </section>

      {/* Sticky filter bar */}
      <section className="filter-bar mb-4">
        <div className="row g-2 align-items-center">
          <div className="col-md-4">
            <input
              className="form-control"
              placeholder="Search by name or profile ID"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="col-md-2">
            <select className="form-select" value={gender} onChange={(e) => setGender(e.target.value)}>
              <option value="All">All genders</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div className="col-md-3">
            <input
              className="form-control"
              placeholder="City (e.g., Pune)"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
          </div>
          <div className="col-md-2">
            <select className="form-select" value={ageRange} onChange={(e) => setAgeRange(e.target.value)}>
              {ageRanges.map(r => <option key={r.id} value={r.id}>{r.label}</option>)}
            </select>
          </div>
          <div className="col-md-1 d-flex gap-2">
            <button className="btn btn-primary w-100">Search</button>
            <button className="btn btn-outline-secondary" onClick={handleClear}>Clear</button>
          </div>
        </div>
      </section>

      {/* Profiles grid */}
      <section className="section">
        <div className="row">
          {filtered.length > 0 ? (
            filtered.map(profile => <MatrimonyCard key={profile.id} profile={profile} />)
          ) : (
            <div className="col-12 text-center py-5">
              <p className="fs-5">No profiles found matching your filters.</p>
              <p className="text-muted">
                Be the first in your area — <Link to="/create-profile">create a profile</Link>.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="cta-footer my-5 text-center">
        <h2 className="display-6">Join thousands of Kumbhar families finding happiness together.</h2>
        <Link to="/create-profile" className="btn btn-light btn-lg mt-4" style={{ color: '#7B2A3B' }}>
          Create Your Profile Now
        </Link>
      </section>
    </div>
  );
};

export default MatrimonyPage;
