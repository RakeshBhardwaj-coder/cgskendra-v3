import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { auth, ensureUserDocument, isOwnerEmail, OWNER_NAME } from '../../firebase.js';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  setPersistence,
  browserLocalPersistence,
  onAuthStateChanged,
  updateProfile
} from 'firebase/auth';
import './login.css';

function DiyaBaatiLamp({ isLit, onToggle, isTypingPassword, isLoading }) {
  return (
    <div className={`diya-stage ${isLit ? 'is-lit' : 'is-unlit'} ${isTypingPassword ? 'is-calm' : ''} ${isLoading ? 'is-radiant' : ''}`}>
      {/* Ambient radial light aura cast by the Diya Baati */}
      <div className="diya-ambient-glow" aria-hidden="true" />
      <div className="diya-floor-reflection" aria-hidden="true" />

      {/* Floating warm light motes when lit */}
      <div className="diya-embers" aria-hidden="true">
        <span className="ember ember-1" />
        <span className="ember ember-2" />
        <span className="ember ember-3" />
        <span className="ember ember-4" />
        <span className="ember ember-5" />
      </div>

      <button
        type="button"
        className="diya-interactive-btn"
        onClick={onToggle}
        aria-pressed={isLit}
        aria-label={isLit ? 'Extinguish Diya Baati' : 'Light Diya Baati'}
      >
        <svg
          className="diya-svg"
          viewBox="0 0 360 320"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-hidden="true"
        >
          <defs>
            {/* Flame gradients */}
            <radialGradient id="flameHalo" cx="50%" cy="55%" r="50%">
              <stop offset="0%" stopColor="#fde047" stopOpacity="0.65" />
              <stop offset="40%" stopColor="#f59e0b" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#ea580c" stopOpacity="0" />
            </radialGradient>

            <linearGradient id="outerFlame" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#ea580c" />
              <stop offset="45%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#fde047" />
            </linearGradient>

            <linearGradient id="innerFlame" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#fbbf24" />
              <stop offset="55%" stopColor="#fef08a" />
              <stop offset="100%" stopColor="#ffffff" />
            </linearGradient>

            {/* Ghee / oil pool gradient */}
            <radialGradient id="gheePool" cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor={isLit ? '#fcd34d' : '#78501a'} />
              <stop offset="65%" stopColor={isLit ? '#d97706' : '#57370f'} />
              <stop offset="100%" stopColor={isLit ? '#92400e' : '#3d2408'} />
            </radialGradient>

            {/* Clay / Terracotta Diya body gradient */}
            <linearGradient id="diyaClayBody" x1="60" y1="165" x2="300" y2="250" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={isLit ? '#d97742' : '#7a3e26'} />
              <stop offset="50%" stopColor={isLit ? '#b4532a' : '#5e2c19'} />
              <stop offset="100%" stopColor={isLit ? '#6e2812' : '#3a1a0e'} />
            </linearGradient>

            {/* Diya inner rim highlight */}
            <linearGradient id="diyaRim" x1="80" y1="160" x2="280" y2="180" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={isLit ? '#f3a871' : '#8e4d32'} />
              <stop offset="50%" stopColor={isLit ? '#ffd6a5' : '#6f3a23'} />
              <stop offset="100%" stopColor={isLit ? '#9c431f' : '#4a2415'} />
            </linearGradient>

            {/* Ornate Brass Thali gradient */}
            <linearGradient id="brassThali" x1="25" y1="240" x2="335" y2="290" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={isLit ? '#ca8a04' : '#5e4515'} />
              <stop offset="30%" stopColor={isLit ? '#fde047' : '#856522'} />
              <stop offset="60%" stopColor={isLit ? '#d97706' : '#634918'} />
              <stop offset="85%" stopColor={isLit ? '#fef08a' : '#7a5c20'} />
              <stop offset="100%" stopColor={isLit ? '#854d0e' : '#3e2d0d'} />
            </linearGradient>

            <linearGradient id="brassEdge" x1="25" y1="260" x2="335" y2="260" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={isLit ? '#713f12' : '#2f2108'} />
              <stop offset="50%" stopColor={isLit ? '#eab308' : '#664c1a'} />
              <stop offset="100%" stopColor={isLit ? '#713f12' : '#2f2108'} />
            </linearGradient>

            {/* Cotton Baati gradient */}
            <linearGradient id="cottonBaati" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={isLit ? '#fef3c7' : '#a8a29e'} />
              <stop offset="60%" stopColor={isLit ? '#fde68a' : '#d6d3d1'} />
              <stop offset="100%" stopColor={isLit ? '#f59e0b' : '#78716c'} />
            </linearGradient>

            {/* Sacred mandala / aura ring */}
            <radialGradient id="mandalaRing" cx="50%" cy="50%" r="50%">
              <stop offset="60%" stopColor="#f59e0b" stopOpacity="0" />
              <stop offset="85%" stopColor="#fbbf24" stopOpacity={isLit ? '0.18' : '0.04'} />
              <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Subtle sacred halo behind flame */}
          <circle cx="180" cy="118" r="108" fill="url(#mandalaRing)" />
          {isLit && (
            <circle className="flame-halo-circle" cx="180" cy="108" r="88" fill="url(#flameHalo)" />
          )}

          {/* Brass Thali (Pedestal Plate) */}
          <ellipse cx="180" cy="272" rx="148" ry="26" fill="#000000" fillOpacity="0.45" />
          <path
            d="M32 254 C32 276, 328 276, 328 254 L314 268 C290 286, 70 286, 46 268 Z"
            fill="url(#brassEdge)"
          />
          <ellipse cx="180" cy="252" rx="148" ry="24" fill="url(#brassThali)" />
          <ellipse
            cx="180"
            cy="251"
            rx="132"
            ry="18"
            fill="none"
            stroke={isLit ? '#fef9c3' : '#785e2a'}
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />
          <ellipse
            cx="180"
            cy="251"
            rx="102"
            ry="13"
            fill="none"
            stroke={isLit ? '#92400e' : '#3d2b0b'}
            strokeOpacity="0.4"
            strokeWidth="1"
            strokeDasharray="4 4"
          />

          {/* Diya Base Foot */}
          <path
            d="M126 238 C134 252, 226 252, 234 238 L224 226 L136 226 Z"
            fill={isLit ? '#5c200d' : '#2e140a'}
          />

          {/* Terracotta / Brass Diya Bowl Body with traditional pinched lip */}
          <path
            d="M66 172
               C66 222, 118 242, 180 242
               C242 242, 294 222, 294 172
               C275 180, 235 186, 180 186
               C125 186, 85 180, 66 172 Z"
            fill="url(#diyaClayBody)"
          />

          {/* Decorative carved lotus petals along diya exterior */}
          <g opacity={isLit ? '0.65' : '0.35'} stroke={isLit ? '#f59e0b' : '#854d0e'} strokeWidth="1.2" fill="none">
            <path d="M96 196 Q112 222 132 204" />
            <path d="M132 204 Q156 230 180 208" />
            <path d="M180 208 Q204 230 228 204" />
            <path d="M228 204 Q248 222 264 196" />
          </g>

          {/* Outer Diya Rim */}
          <ellipse cx="180" cy="172" rx="114" ry="26" fill="url(#diyaRim)" />

          {/* Pointed Spout / Pinched Lip at the front-top of the Diya for the Baati */}
          <path
            d="M150 151 C164 140, 196 140, 210 151 C202 162, 190 166, 180 166 C170 166, 158 162, 150 151 Z"
            fill="url(#diyaRim)"
          />

          {/* Inner Hollow & Golden Ghee Pool */}
          <ellipse cx="180" cy="172" rx="98" ry="20" fill={isLit ? '#451a03' : '#241005'} />
          <ellipse cx="180" cy="174" rx="90" ry="16" fill="url(#gheePool)" />

          {/* Ghee Surface Shimmer */}
          <ellipse
            cx="178"
            cy="173"
            rx="56"
            ry="8"
            fill={isLit ? '#fef08a' : '#a16207'}
            fillOpacity={isLit ? '0.45' : '0.15'}
          />

          {/* Twisted Cotton Baati (Wick) soaked in ghee and rising at the lip */}
          <g className="diya-baati-group">
            {/* Submerged tail in ghee */}
            <path
              d="M158 175 C168 172, 175 162, 179 148"
              stroke="url(#cottonBaati)"
              strokeWidth="8"
              strokeLinecap="round"
            />
            {/* Twisted cotton wick body */}
            <path
              d="M174 160 C177 152, 179 144, 180 132"
              stroke="url(#cottonBaati)"
              strokeWidth="6.5"
              strokeLinecap="round"
            />
            {/* Wick tip (glowing ember when lit, dark charred tip when unlit) */}
            <circle
              cx="180"
              cy="131"
              r="3.2"
              fill={isLit ? '#ffedd5' : '#292524'}
            />
          </g>

          {/* Smoke wisp when unlit */}
          {!isLit && (
            <g className="diya-smoke" stroke="#a8a29e" strokeWidth="1.5" strokeLinecap="round" fill="none">
              <path className="smoke-strand-1" d="M180 126 C176 112, 186 98, 178 82 C173 72, 182 60, 179 48" />
              <path className="smoke-strand-2" d="M182 124 C188 112, 176 96, 184 82" />
            </g>
          )}

          {/* Animated Diya Jyoti Flame when lit */}
          {isLit && (
            <g className="diya-flame-group">
              {/* Outer saffron-amber teardrop flame */}
              <path
                className="flame-outer"
                d="M180 56
                   C192 78, 204 102, 200 119
                   C197 131, 189 136, 180 136
                   C171 136, 163 131, 160 119
                   C156 102, 168 78, 180 56 Z"
                fill="url(#outerFlame)"
              />
              {/* Bright golden-white inner flame */}
              <path
                className="flame-inner"
                d="M180 78
                   C187 94, 193 108, 190 120
                   C188 128, 184 132, 180 132
                   C176 132, 172 128, 170 120
                   C167 108, 173 94, 180 78 Z"
                fill="url(#innerFlame)"
              />
              {/* Blue-violet flame base kiss around wick */}
              <ellipse cx="180" cy="129" rx="5.5" ry="3.5" fill="#60a5fa" fillOpacity="0.45" />
            </g>
          )}
        </svg>
      </button>

      <div className="diya-control-bar">
        <button
          type="button"
          className={`diya-toggle-btn ${isLit ? 'lit' : 'unlit'}`}
          onClick={onToggle}
        >
          <span className="diya-toggle-flame-icon" aria-hidden="true">
            <i className={`fa-solid ${isLit ? 'fa-fire' : 'fa-wand-magic-sparkles'}`} />
          </span>
          <span>{isLit ? 'Diya Lit — Tap to Dim' : 'Light the Diya Baati'}</span>
        </button>
      </div>
    </div>
  );
}

function Login() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [isLit, setIsLit] = useState(false);
  const [isTypingPassword, setIsTypingPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const rawRedirect = searchParams.get('redirect') || '';
  const redirectTarget = rawRedirect.startsWith('/') && !rawRedirect.startsWith('//') ? rawRedirect : '/dashboard';

  const [unauthorizedHost, setUnauthorizedHost] = useState('');
  const [copiedHost, setCopiedHost] = useState(false);

  const getFriendlyAuthError = (err) => {
    const code = err?.code || '';
    switch (code) {
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
        return 'Invalid email or password. If you do not have an account yet, click "Sign Up" below.';
      case 'auth/invalid-email':
        return 'Please enter a valid email address.';
      case 'auth/email-already-in-use':
        return 'An account with this email already exists. Please Sign In instead.';
      case 'auth/weak-password':
        return 'Password should be at least 6 characters long.';
      case 'auth/too-many-requests':
        return 'Too many failed attempts. Please wait a few minutes and try again.';
      case 'auth/popup-closed-by-user':
        return 'Google Sign-In popup was closed before completing sign-in.';
      case 'auth/popup-blocked':
        return 'Popup was blocked by your browser. Please allow popups for this site and try again.';
      case 'auth/unauthorized-domain':
        return `Google Sign-In requires "${window.location.hostname}" to be added under Firebase Console → Authentication → Settings → Authorized domains. You can also sign in with Email & Password below.`;
      default:
        return err?.message || 'Authentication failed. Please try again.';
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        navigate(redirectTarget, { replace: true });
      }
    });
    return () => unsubscribe();
  }, [navigate, redirectTarget]);

  const handleLightOnFocus = () => {
    if (!isLit) {
      setIsLit(true);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setUnauthorizedHost('');
    setLoading(true);
    setIsLit(true);

    const trimmedEmail = email.trim();

    try {
      await setPersistence(auth, browserLocalPersistence);

      if (isSignUp) {
        const userCredential = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
        const user = userCredential.user;
        const resolvedName = name.trim() || (isOwnerEmail(trimmedEmail) ? OWNER_NAME : '');

        if (resolvedName) {
          await updateProfile(user, {
            displayName: resolvedName
          });
        }

        await ensureUserDocument(user, {
          fallbackName: resolvedName,
          createIfMissing: true
        });
      } else {
        const userCredential = await signInWithEmailAndPassword(auth, trimmedEmail, password);
        await ensureUserDocument(userCredential.user, {
          createIfMissing: true
        });
      }

      navigate(redirectTarget, { replace: true });
    } catch (err) {
      console.warn("Auth Notice:", err?.code || err?.message);
      setError(getFriendlyAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setUnauthorizedHost('');
    setLoading(true);
    setIsLit(true);

    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      await ensureUserDocument(user, {
        fallbackName: user.displayName || 'Google User',
        createIfMissing: true
      });

      navigate(redirectTarget, { replace: true });
    } catch (err) {
      console.warn("Google Sign-In Notice:", err?.code || err?.message);
      if (err?.code === 'auth/unauthorized-domain') {
        setUnauthorizedHost(window.location.hostname);
      }
      setError(getFriendlyAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`diya-login-page ${isLit ? 'theme-lit' : 'theme-unlit'}`}>
      {/* Full-viewport warm ambient light backdrop */}
      <div className="sanctum-backdrop" aria-hidden="true" />

      <div className="diya-login-shell">
        {/* Left Altar Column: Interactive Indian Diya Baati */}
        <section className="diya-altar-column" aria-label="Interactive Diya Baati Lamp">
          <div className="sanctum-brand-block">
            <span className="sanctum-brand-name">CG Gramin Shadhna Kendra</span>
            <h1 className="sanctum-headline">
              {isLit ? 'Welcome to the Sacred Portal' : 'Kindle the Diya to Begin'}
            </h1>
            <p className="sanctum-subtext">
              {isLit
                ? 'Your study and sadhna portal is illuminated. Sign in below to continue your journey.'
                : 'Tap the traditional clay diya baati or start typing to illuminate the sign-in form.'}
            </p>
          </div>

          <DiyaBaatiLamp
            isLit={isLit}
            onToggle={() => setIsLit((prev) => !prev)}
            isTypingPassword={isTypingPassword}
            isLoading={loading}
          />
        </section>

        {/* Right Column: Login Card */}
        <section className="login-card-column">
          <div className={`login-card ${isLit ? 'card-lit' : 'card-unlit'}`}>
            <div className="login-header">
              <h2>{isSignUp ? 'Create Account' : 'Sign In'}</h2>
              <p>
                {isSignUp
                  ? 'Register your account to access courses and sadhna details'
                  : 'Enter your email and password to access your dashboard'}
              </p>
            </div>

            {error && (
              <div className="login-error-alert" role="alert">
                <div className="login-error-row">
                  <i className="fa-solid fa-circle-exclamation" aria-hidden="true" />
                  <span>{error}</span>
                </div>
                {unauthorizedHost && (
                  <button
                    type="button"
                    className="copy-domain-btn"
                    onClick={() => {
                      navigator.clipboard?.writeText(unauthorizedHost);
                      setCopiedHost(true);
                      setTimeout(() => setCopiedHost(false), 2000);
                    }}
                  >
                    {copiedHost ? 'Copied domain!' : `Copy domain: ${unauthorizedHost}`}
                  </button>
                )}
              </div>
            )}

            <form className="login-form" onSubmit={handleSubmit}>
              {isSignUp && (
                <div className="input-group">
                  <label htmlFor="login-fullname">Full Name</label>
                  <div className="input-field-wrapper">
                    <i className="fa-solid fa-user field-icon" aria-hidden="true" />
                    <input
                      id="login-fullname"
                      type="text"
                      required={isSignUp}
                      value={name}
                      onFocus={handleLightOnFocus}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your full name"
                    />
                  </div>
                </div>
              )}

              <div className="input-group">
                <label htmlFor="login-email">Email Address</label>
                <div className="input-field-wrapper">
                  <i className="fa-solid fa-envelope field-icon" aria-hidden="true" />
                  <input
                    id="login-email"
                    type="email"
                    required
                    value={email}
                    onFocus={handleLightOnFocus}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                  />
                </div>
              </div>

              <div className="input-group">
                <div className="label-row">
                  <label htmlFor="login-password">Password</label>
                </div>
                <div className="input-field-wrapper">
                  <i className="fa-solid fa-key field-icon" aria-hidden="true" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onFocus={() => {
                      handleLightOnFocus();
                      setIsTypingPassword(true);
                    }}
                    onBlur={() => setIsTypingPassword(false)}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                  />
                  <button
                    type="button"
                    className="password-visibility-btn"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    <i className={`fa-solid ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`} aria-hidden="true" />
                  </button>
                </div>
              </div>

              <button type="submit" className="login-submit-btn" disabled={loading}>
                {loading ? (
                  <span className="btn-loading">
                    <i className="fa-solid fa-spinner fa-spin" aria-hidden="true" />
                    <span>Please wait...</span>
                  </span>
                ) : (
                  isSignUp ? 'Sign Up' : 'Sign In'
                )}
              </button>
            </form>

            <div className="login-divider">
              <span>or</span>
            </div>

            <div className="social-login-section">
              <button
                type="button"
                className="google-signin-btn"
                onClick={handleGoogleSignIn}
                disabled={loading}
              >
                <i className="fa-brands fa-google" aria-hidden="true" />
                <span>Continue with Google</span>
              </button>
            </div>

            <div className="auth-toggle-text">
              {isSignUp ? (
                <p>
                  Already have an account?{' '}
                  <button
                    type="button"
                    className="auth-switch-link"
                    onClick={() => {
                      setIsSignUp(false);
                      setError('');
                    }}
                  >
                    Sign In
                  </button>
                </p>
              ) : (
                <p>
                  Don&apos;t have an account?{' '}
                  <button
                    type="button"
                    className="auth-switch-link"
                    onClick={() => {
                      setIsSignUp(true);
                      setError('');
                    }}
                  >
                    Sign Up
                  </button>
                </p>
              )}
            </div>

            <div className="login-footer">
              <button type="button" className="back-home-btn" onClick={() => navigate('/')}>
                <i className="fa-solid fa-arrow-left" aria-hidden="true" />
                <span>Back to Home</span>
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default Login;