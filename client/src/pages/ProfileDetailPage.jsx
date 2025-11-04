import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const ProfileDetailPage = () => {
  const { profileId } = useParams();
  const { currentUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isImageExpanded, setIsImageExpanded] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data } = await api.get(`/matrimony/profiles/${profileId}`);
        setProfile(data);
      } catch (err) {
        console.error('Error loading profile:', err);
        setError('Profile not found or could not be loaded.');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [profileId]);

  const handleDeleteProfile = async () => {
    const confirmDelete = window.confirm('Are you sure you want to delete your profile? This action cannot be undone.');
    if (!confirmDelete) return;
    try {
      await api.delete('/matrimony/profile');
      alert('Your profile has been deleted successfully.');
      navigate('/matrimony');
    } catch (err) {
      alert('Failed to delete your profile. Please try again.');
    }
  };

  if (loading)
    return (
      <div className="text-center py-5">
        <div className="spinner-border" style={{ color: '#C76B28', width: '3rem', height: '3rem' }}></div>
      </div>
    );

  if (error)
    return (
      <main className="container py-5 text-center">
        <h2 className="fw-bold">{error}</h2>
        <p className="text-muted">Please check the profile link or try again later.</p>
        <Link to="/matrimony" className="btn btn-primary mt-3">Back to Matrimony</Link>
      </main>
    );

  if (!profile) return <p className="text-center py-5">No profile data available.</p>;

  const isOwner = currentUser && currentUser.uid === profile.userId;
  const imageUrl = profile.profilePhotoUrl
    ? `${api.defaults.baseURL.replace('/api', '')}${profile.profilePhotoUrl}`
    : 'https://placehold.co/400x400/FFF7EF/7B2A3B?text=Profile+Photo';

  return (
    <main className="profile-page fade-in">
      <div className="container profile-content">
        <div className="profile-card shadow-lg">
          <div className="profile-header">
            {/* Profile Image Section */}
            <div className="text-center position-relative">
              <img
                src={imageUrl}
                alt={profile.fullName}
                className="profile-avatar shadow"
                onClick={() => setIsImageExpanded(true)}
                style={{ cursor: 'pointer' }}
              />
              <small className="text-muted d-block mt-2">Click to expand</small>
            </div>

            {/* Summary Section */}
            <div className="profile-summary">
              <h2 className="fw-bold">{profile.fullName}</h2>
              <p className="text-muted">{profile.gender}, {profile.age} years</p>
              <p><strong>{profile.education}</strong> • {profile.occupation}</p>
              <p className="text-muted">{profile.religion || 'Hindu'} - {profile.caste || 'Kumbhar'}</p>

              {isOwner && (
                <div className="d-flex gap-2 mt-3">
                  <button className="btn btn-outline-primary" onClick={() => navigate('/create-profile')}>✏️ Edit</button>
                  <button className="btn btn-outline-danger" onClick={handleDeleteProfile}>🗑️ Delete</button>
                </div>
              )}
            </div>
          </div>

          <hr />

          {/* Info Sections */}
          <div className="row g-4">
            {/* Left */}
            <div className="col-md-6">
              <div className="info-box">
                <h5>Personal Information</h5>
                <ul>
                  <li><strong>Height:</strong> {profile.height || '—'}</li>
                  <li><strong>Weight:</strong> {profile.weight || '—'}</li>
                  <li><strong>Diet:</strong> {profile.diet || '—'}</li>
                  <li><strong>Smoking:</strong> {profile.smoking || '—'}</li>
                  <li><strong>Drinking:</strong> {profile.drinking || '—'}</li>
                </ul>
              </div>

              {/* 🎓 Education & Career */}
              <div className="info-box mt-4">
                <h5>Education & Career</h5>
                <ul>
                  <li><strong>Education:</strong> {profile.education || '—'}</li>
                  <li><strong>Occupation:</strong> {profile.occupation || '—'}</li>
                  <li><strong>Company:</strong> {profile.company || '—'}</li>
                  <li><strong>Work Location:</strong> {profile.workLocation || '—'}</li>
                  <li><strong>Annual Income:</strong> {profile.annualIncome || '—'}</li>
                </ul>
              </div>

              <div className="info-box mt-4">
                <h5>Family Details</h5>
                <ul>
                  <li><strong>Father:</strong> {profile.fatherName || '—'} ({profile.fatherOccupation || '—'})</li>
                  <li><strong>Mother:</strong> {profile.motherName || '—'} ({profile.motherOccupation || '—'})</li>
                  <li><strong>Siblings:</strong> {profile.brothers || 0} Brothers, {profile.sisters || 0} Sisters</li>
                </ul>
              </div>
            </div>

            {/* Right */}
            <div className="col-md-6">
              <div className="info-box">
                <h5>Partner Preferences</h5>
                {profile.partnerAgeRange || profile.partnerEducation || profile.partnerOccupation ? (
                  <ul>
                    <li><strong>Age Range:</strong> {profile.partnerAgeRange || '—'}</li>
                    <li><strong>Education:</strong> {profile.partnerEducation || '—'}</li>
                    <li><strong>Occupation:</strong> {profile.partnerOccupation || '—'}</li>
                    <li><strong>Location:</strong> {profile.partnerLocation || '—'}</li>
                  </ul>
                ) : (
                  <p className="text-muted">Not specified.</p>
                )}
              </div>

              <div className="info-box mt-4">
                <h5>Contact Information</h5>
                {profile.contactNumber ? (
                  <ul>
                    <li><strong>Phone:</strong> {profile.contactNumber}</li>
                    <li><strong>Email:</strong> {profile.email}</li>
                  </ul>
                ) : (
                  <p className="text-muted">Hidden by user.</p>
                )}
              </div>
            </div>
          </div>

          <div className="text-center mt-5">
            <button className="btn btn-primary px-4 py-2">💌 Express Interest</button>
            <Link to="/matrimony" className="btn btn-outline-secondary ms-2">⬅ Back</Link>
          </div>
        </div>
      </div>

      {/* Expanded Image Modal */}
      {isImageExpanded && (
        <div className="image-lightbox" onClick={() => setIsImageExpanded(false)}>
          <img src={imageUrl} alt="Expanded Profile" className="expanded-img" />
          <span className="close-lightbox">✕</span>
        </div>
      )}
    </main>
  );
};

export default ProfileDetailPage;
