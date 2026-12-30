import React, { useState, useRef, useEffect } from 'react';

import { Link, useNavigate, useLocation } from 'react-router-dom';

import { auth, ensureUserDocument, isOwnerEmail } from '../../firebase.js';

import { onAuthStateChanged } from 'firebase/auth';

import ThemeToggle from '../common/ThemeToggle.jsx';
import './navbar.css';



function Navbar({ onNavigate }) {

    const [isOpen, setIsOpen] = useState(false);

    const [activeLink, setActiveLink] = useState('Home');

    const [currentUser, setCurrentUser] = useState(null);

    const [isAdmin, setIsAdmin] = useState(false);

    const [loadingAuth, setLoadingAuth] = useState(true);



    const navRef = useRef(null);

    const navigate = useNavigate();

    const location = useLocation();



    // Firebase Auth State Listener

    useEffect(() => {

        const unsubscribe = onAuthStateChanged(auth, async (user) => {

            if (user) {

                setCurrentUser(user);

                try {

                    const userData = await ensureUserDocument(user);

                    if (
                        isOwnerEmail(user.email) ||
                        userData?.role === 'admin' ||
                        userData?.isAdmin === true ||
                        userData?.owner === true
                    ) {

                        setIsAdmin(true);

                    } else {

                        setIsAdmin(false);

                    }

                } catch (err) {

                    console.warn("Unable to verify user role:", err?.message);

                    setIsAdmin(isOwnerEmail(user.email));

                }

            } else {

                setCurrentUser(null);

                setIsAdmin(false);

            }

            setLoadingAuth(false);

        });



        return () => unsubscribe();

    }, []);



    useEffect(() => {

        const handleClickOutside = (event) => {

            if (navRef.current && !navRef.current.contains(event.target)) {

                setIsOpen(false);

            }

        };



        document.addEventListener('mousedown', handleClickOutside);

        return () => {

            document.removeEventListener('mousedown', handleClickOutside);

        };

    }, []);



    const handleNavClick = (link) => {

        setActiveLink(link);

        setIsOpen(false);



        let sectionId = link.toLowerCase();

        if (link === 'Posts') sectionId = 'posts';

        if (link === 'AboutUs') sectionId = 'aboutus';

        if (link === 'Information') sectionId = 'information';

        const view = link === 'Sadhna' ? 'sadhna' : 'home';

        if (location.pathname !== '/') {
            navigate('/', { state: { view, scrollTo: sectionId } });
            return;
        }

        if (onNavigate) {
            onNavigate(view, sectionId);
        }

    };



    const handleLogin = (e) => {

        e.preventDefault();

        setIsOpen(false);

        navigate('/login');

    };



    // 🌟 ROLE BASED NAVIGATION HANDLER

    const handleUserClick = (e) => {

        e.preventDefault();

        setIsOpen(false);

        if (isAdmin) {

            navigate('/dashboard'); // Admin Panel

        } else {

            navigate('/purchased'); // Purchased Panel for Normal Users

        }

    };



    return (

        <nav className="navbar" ref={navRef}>

            {/* Top Linear Loading Bar */}

            {loadingAuth && (

                <div className="navbar-loading-track">

                    <div style={{

                        width: '50%',

                        height: '100%',

                        background: '#4f46e5',

                        animation: 'indeterminateBar 1.2s infinite linear',

                        position: 'absolute'

                    }}></div>

                </div>

            )}



            {/* Brand Logo & Title */}

            <div className="nav-brand" onClick={() => handleNavClick('Home')}>

                <div className="brand-logo"><img src="/logo.png" alt="Logo" /></div>

                <div className="brand-text">

                    <span className="brand-title">छत्तीसगढ़ ग्रामीण साधना केंद्र</span>

                    <span className="brand-subtitle">तंत्र, मंत्र, साधना सिद्धि और आध्यात्मिक मार्गदर्शन का प्राचीन केंद्र।</span>

                </div>

            </div>



            {/* Mobile Actions: Night Mode + Menu Toggle */}

            <div className="nav-mobile-actions">

                <ThemeToggle variant="compact" />

                <button

                    className="menu-icon"

                    type="button"

                    aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}

                    aria-expanded={isOpen}

                    aria-controls="primary-navigation"

                    onClick={() => setIsOpen(!isOpen)}

                >

                    {isOpen ? '✕' : '☰'}

                </button>

            </div>



            {/* Navigation Links */}

            <ul id="primary-navigation" className={`nav-links ${isOpen ? 'active' : ''}`}>

               

                {/* 1. Mobile View mein User Info / Login */}

                <li className="mobile-login-container">

                    {loadingAuth ? (

                        <div className="nav-loading-pill">

                            <div className="spinner-mini" style={{ width: '14px', height: '14px', border: '2px solid var(--nm-border-strong)', borderTopColor: '#4f46e5', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }}></div>

                            <span>Checking session...</span>

                        </div>

                    ) : currentUser ? (

                        <div className="mobile-user-badge" onClick={handleUserClick}>

                            <div className="mobile-user-name">

                                👤 {currentUser.displayName || currentUser.email.split('@')[0]}

                            </div>

                            <div className="mobile-user-email">

                                {currentUser.email} {isAdmin ? ' (Admin)' : ' (User)'}

                            </div>

                        </div>

                    ) : (

                        <button className="mobile-admin-login-btn" onClick={handleLogin}>

                            <span>➔</span> Login

                        </button>

                    )}

                    <div className="mobile-theme-row">

                        <ThemeToggle variant="mobile" showLabel />

                    </div>

                </li>



                {/* 2. My Purchases Route Link (Updated) */}

                <li className="purchased-item">

                    <a

                        href="/purchased"

                        className={activeLink === 'Purchased' ? 'active-link' : ''}

                        onClick={(e) => {

                            e.preventDefault();

                            setActiveLink('Purchased');

                            setIsOpen(false);

                            navigate('/purchased');

                        }}

                    >

                        <span className="premium-icon">💎</span>

                        <span className="premium-text">My Purchases</span>

                    </a>

                </li>



                {/* 3. Home Link */}

                <li className="home-item">

                    <a

                        href="#home"

                        className={activeLink === 'Home' ? 'active-link' : ''}

                        onClick={(e) => { e.preventDefault(); handleNavClick('Home'); }}

                    >

                        <span className="nav-icon">✨</span> Home

                    </a>

                </li>



                {/* 3b. Posts Link (right after Home) */}

                <li className="posts-item">

                    <a

                        href="#posts"

                        className={activeLink === 'Posts' ? 'active-link' : ''}

                        onClick={(e) => { e.preventDefault(); handleNavClick('Posts'); }}

                    >

                        <span className="nav-icon">📢</span> Posts

                    </a>

                </li>



                {/* 4. Process Link */}

                <li className="process-item">

                    <a

                        href="#process"

                        className={activeLink === 'Process' ? 'active-link' : ''}

                        onClick={(e) => { e.preventDefault(); handleNavClick('Process'); }}

                    >

                        <span className="nav-icon">📊</span> Process

                    </a>

                </li>



                {/* 5. Info Link */}

                <li className="info-item">

                    <a

                        href="#information"

                        className={activeLink === 'Information' ? 'active-link' : ''}

                        onClick={(e) => { e.preventDefault(); handleNavClick('Information'); }}

                    >

                        <span className="nav-icon">ℹ️</span> Info

                    </a>

                </li>



                {/* 6. About Us Link */}

                <li className="about-item">

                    <a

                        href="#aboutus"

                        className={activeLink === 'AboutUs' ? 'active-link' : ''}

                        onClick={(e) => { e.preventDefault(); handleNavClick('AboutUs'); }}

                    >

                        <span className="nav-icon">ℹ️</span> About Us

                    </a>

                </li>



                {/* 7. Sadhna Link */}

                <li className="sadhna-item">

                    <a

                        href="#sadhna"

                        className={activeLink === 'Sadhna' ? 'active-link' : ''}

                        onClick={(e) => {

                            e.preventDefault();

                            handleNavClick('Sadhna');

                        }}

                    >

                        <span className="nav-icon">🎁</span> Sadhna

                    </a>

                </li>

            </ul>



            {/* Desktop Right Side Login / User Info */}

            <div className="nav-right">

                <ThemeToggle variant="compact" />

                {loadingAuth ? (

                    <div className="nav-loading-pill">

                        <div style={{ width: '14px', height: '14px', border: '2px solid var(--nm-border-strong)', borderTopColor: '#4f46e5', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }}></div>

                        <span>Loading...</span>

                    </div>

                ) : currentUser ? (

                    <div

                        className="user-profile-badge"

                        onClick={handleUserClick}

                        title={isAdmin ? "Go to Admin Panel" : "Go to Purchased Sadhna"}

                    >

                        <span className="user-profile-name">

                            <i className="fa-solid fa-user-check" style={{ color: 'var(--nm-accent)' }}></i>

                            {currentUser.displayName || currentUser.email.split('@')[0]}

                        </span>

                        <span className="user-profile-email">

                            {currentUser.email} {isAdmin ? ' 🛡️ Admin' : ''}

                        </span>

                    </div>

                ) : (

                    <button className="login-btn" onClick={handleLogin}>

                        <span>➔</span> Login

                    </button>

                )}

            </div>



            {/* CSS Animation Keyframes */}

            <style>{`

                @keyframes indeterminateBar {

                    0% { left: -50%; }

                    50% { left: 25%; width: 50%; }

                    100% { left: 100%; width: 20%; }

                }

                @keyframes spin {

                    0% { transform: rotate(0deg); }

                    100% { transform: rotate(360deg); }

                }

            `}</style>

        </nav>

    );

}



Navbar.defaultProps = {

    onNavigate: () => {}

};



export default Navbar;