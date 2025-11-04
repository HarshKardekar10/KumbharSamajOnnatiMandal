import React from 'react';
// We use NavLink to get the automatic 'active' class for styling the current page's link
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase';

// The 'onOpenCreatePostModal' prop has been REMOVED
const Navbar = () => {
    const { currentUser } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            await signOut(auth);
            navigate('/login');
        } catch (error) {
            console.error('Failed to log out', error);
        }
    };

    return (
        <nav className="navbar navbar-expand-lg navbar-light navbar-theme sticky-top">
            <div className="container content-container">
                {/* PART 1: The Brand/Logo on the far left. This remains unchanged. */}
                <Link className="navbar-brand fs-4 d-flex align-items-center" to="/">
                    <img src="/logo.png" alt="Community Logo" className="me-3" style={{ height: '40px' }} />
                    <span>कुंभार समाजोन्नती मंडळ</span>
                </Link>

                <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#mainNavbar">
                    <span className="navbar-toggler-icon" />
                </button>

                <div className="collapse navbar-collapse" id="mainNavbar">
                    {/* --- THIS IS THE DEFINITIVE FIX --- */}
                    {/* We now have ONE single list with 'ms-auto' which pushes ALL items to the far right. */}
                    <ul className="navbar-nav ms-auto align-items-center">
                        {/* Main Navigation Links */}
                        <li className="nav-item">
                            <NavLink className="nav-link" end to="/">Home</NavLink>
                        </li>
                        <li className="nav-item">
                            <NavLink className="nav-link" to="/about">About Community</NavLink>
                        </li>
                        <li className="nav-item">
                            <NavLink className="nav-link" to="/news">News & Updates</NavLink>
                        </li>
                        
                        {/* Matrimony Dropdown */}
                        {currentUser && (
                            <li className="nav-item dropdown">
                                <div className="nav-link dropdown-toggle" id="matrimonyDropdown" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                                    Matrimony
                                </div>
                                <ul className="dropdown-menu" aria-labelledby="matrimonyDropdown">
                                    <li><Link className="dropdown-item" to="/matrimony">Search Profiles</Link></li>
                                    <li><Link className="dropdown-item" to="/create-profile">Create Profile</Link></li>
                                </ul>
                            </li>
                        )}

                        {/* Login/Register/Profile Actions */}
                        {currentUser ? (
                             <li className="nav-item dropdown">
                                <div className="nav-link dropdown-toggle" id="userDropdown" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                                    {currentUser.displayName || 'My Profile'}
                                </div>
                                <ul className="dropdown-menu dropdown-menu-end">
                                    {/* The "Create Post" button has been PERMANENTLY REMOVED */}
                                    <li><button className="dropdown-item" onClick={handleLogout}>Logout</button></li>
                                </ul>
                            </li>
                        ) : (
                            <li className="nav-item">
                                <Link className="btn btn-outline-gold ms-2" to="/login">Login / Register</Link>
                            </li>
                        )}
                    </ul>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;