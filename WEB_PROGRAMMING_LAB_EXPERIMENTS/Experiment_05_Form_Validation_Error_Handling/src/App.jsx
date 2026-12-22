import { useState } from 'react';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[0-9]{10}$/;
const STRONG_PASSWORD_REGEX = /^(?=.*[A-Z])(?=.*\d).{8,}$/;

export default function App() {
  const [activeTab, setActiveTab] = useState('register');

  // Registration state
  const [regForm, setRegForm] = useState({
    name: '',
    email: '',
    phone: '',
    bloodGroup: '',
    password: '',
    confirmPassword: '',
  });
  const [regErrors, setRegErrors] = useState({});
  const [regSuccess, setRegSuccess] = useState('');

  // Login state
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [loginErrors, setLoginErrors] = useState({});
  const [loginSuccess, setLoginSuccess] = useState('');

  const handleRegChange = (field, value) => {
    setRegForm((prev) => ({ ...prev, [field]: value }));
    setRegErrors((prev) => ({ ...prev, [field]: '' }));
    setRegSuccess('');
  };

  const validateRegister = () => {
    const errors = {};
    if (!regForm.name.trim()) {
      errors.name = 'Full name is required.';
    } else if (regForm.name.trim().length < 3) {
      errors.name = 'Name must be at least 3 characters.';
    }

    if (!regForm.email.trim()) {
      errors.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(regForm.email.trim())) {
      errors.email = 'Please enter a valid email address (e.g., user@example.com).';
    }

    if (!regForm.phone.trim()) {
      errors.phone = 'Phone number is required.';
    } else if (!PHONE_REGEX.test(regForm.phone.trim())) {
      errors.phone = 'Phone number must be exactly 10 digits.';
    }

    if (!regForm.bloodGroup) {
      errors.bloodGroup = 'Please select a blood group.';
    }

    if (!regForm.password) {
      errors.password = 'Password is required.';
    } else if (!STRONG_PASSWORD_REGEX.test(regForm.password)) {
      errors.password =
        'Password must be at least 8 characters and include 1 uppercase letter and 1 number.';
    }

    if (!regForm.confirmPassword) {
      errors.confirmPassword = 'Confirm password is required.';
    } else if (regForm.confirmPassword !== regForm.password) {
      errors.confirmPassword = 'Passwords do not match.';
    }

    return errors;
  };

  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    const errors = validateRegister();
    if (Object.keys(errors).length > 0) {
      setRegErrors(errors);
      setRegSuccess('');
      return;
    }

    setRegErrors({});
    setRegSuccess(
      `Registration validated! Donor "${regForm.name.trim()}" (${regForm.bloodGroup}) is ready to register.`
    );
  };

  const handleLoginChange = (field, value) => {
    setLoginForm((prev) => ({ ...prev, [field]: value }));
    setLoginErrors((prev) => ({ ...prev, [field]: '' }));
    setLoginSuccess('');
  };

  const validateLogin = () => {
    const errors = {};
    if (!loginForm.email.trim()) {
      errors.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(loginForm.email.trim())) {
      errors.email = 'Enter a valid email address.';
    }

    if (!loginForm.password) {
      errors.password = 'Password is required.';
    } else if (loginForm.password.length < 6) {
      errors.password = 'Password must be at least 6 characters.';
    }
    return errors;
  };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    const errors = validateLogin();
    if (Object.keys(errors).length > 0) {
      setLoginErrors(errors);
      setLoginSuccess('');
      return;
    }

    setLoginErrors({});
    setLoginSuccess(`Login validation passed for ${loginForm.email.trim()}!`);
  };

  return (
    <div className="wrapper">
      <div className="card">
        <span className="badge">Experiment 05 • React Form Validation</span>
        <h2>Form Validation & Error Handling</h2>
        <p style={{ fontSize: '14px', color: '#64748b', marginTop: '4px' }}>
          Client-side validation for required fields, email format, phone digits, and password
          rules.
        </p>

        <div className="tabs">
          <button
            type="button"
            className={`tab-btn ${activeTab === 'register' ? 'active' : ''}`}
            onClick={() => setActiveTab('register')}
          >
            Registration Form
          </button>
          <button
            type="button"
            className={`tab-btn ${activeTab === 'login' ? 'active' : ''}`}
            onClick={() => setActiveTab('login')}
          >
            Login Form
          </button>
        </div>

        {activeTab === 'register' ? (
          <form onSubmit={handleRegisterSubmit} noValidate>
            {regSuccess && <div className="alert-success">{regSuccess}</div>}
            {Object.keys(regErrors).length > 0 && (
              <div className="alert-error">
                Please fix {Object.keys(regErrors).length} validation error(s) below.
              </div>
            )}

            <div className="field">
              <label htmlFor="reg-name">Full Name *</label>
              <input
                id="reg-name"
                type="text"
                className={regErrors.name ? 'invalid' : ''}
                value={regForm.name}
                onChange={(e) => handleRegChange('name', e.target.value)}
                placeholder="e.g., Arjun Kumar"
              />
              {regErrors.name && <p className="error-text">{regErrors.name}</p>}
            </div>

            <div className="field">
              <label htmlFor="reg-email">Email Address *</label>
              <input
                id="reg-email"
                type="email"
                className={regErrors.email ? 'invalid' : ''}
                value={regForm.email}
                onChange={(e) => handleRegChange('email', e.target.value)}
                placeholder="e.g., arjun@example.com"
              />
              {regErrors.email && <p className="error-text">{regErrors.email}</p>}
            </div>

            <div className="field">
              <label htmlFor="reg-phone">Phone Number (10 digits) *</label>
              <input
                id="reg-phone"
                type="text"
                className={regErrors.phone ? 'invalid' : ''}
                value={regForm.phone}
                onChange={(e) => handleRegChange('phone', e.target.value)}
                placeholder="e.g., 9876543210"
              />
              {regErrors.phone && <p className="error-text">{regErrors.phone}</p>}
            </div>

            <div className="field">
              <label htmlFor="reg-blood">Blood Group *</label>
              <select
                id="reg-blood"
                className={regErrors.bloodGroup ? 'invalid' : ''}
                value={regForm.bloodGroup}
                onChange={(e) => handleRegChange('bloodGroup', e.target.value)}
              >
                <option value="">-- Select Blood Group --</option>
                {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
              {regErrors.bloodGroup && <p className="error-text">{regErrors.bloodGroup}</p>}
            </div>

            <div className="field">
              <label htmlFor="reg-password">Password *</label>
              <input
                id="reg-password"
                type="password"
                className={regErrors.password ? 'invalid' : ''}
                value={regForm.password}
                onChange={(e) => handleRegChange('password', e.target.value)}
                placeholder="Min 8 chars, 1 uppercase, 1 digit"
              />
              {regErrors.password && <p className="error-text">{regErrors.password}</p>}
            </div>

            <div className="field">
              <label htmlFor="reg-confirm">Confirm Password *</label>
              <input
                id="reg-confirm"
                type="password"
                className={regErrors.confirmPassword ? 'invalid' : ''}
                value={regForm.confirmPassword}
                onChange={(e) => handleRegChange('confirmPassword', e.target.value)}
                placeholder="Re-enter password"
              />
              {regErrors.confirmPassword && (
                <p className="error-text">{regErrors.confirmPassword}</p>
              )}
            </div>

            <button className="submit-btn" type="submit">
              Validate & Register
            </button>
          </form>
        ) : (
          <form onSubmit={handleLoginSubmit} noValidate>
            {loginSuccess && <div className="alert-success">{loginSuccess}</div>}

            <div className="field">
              <label htmlFor="login-email">Email Address *</label>
              <input
                id="login-email"
                type="email"
                className={loginErrors.email ? 'invalid' : ''}
                value={loginForm.email}
                onChange={(e) => handleLoginChange('email', e.target.value)}
                placeholder="you@example.com"
              />
              {loginErrors.email && <p className="error-text">{loginErrors.email}</p>}
            </div>

            <div className="field">
              <label htmlFor="login-password">Password *</label>
              <input
                id="login-password"
                type="password"
                className={loginErrors.password ? 'invalid' : ''}
                value={loginForm.password}
                onChange={(e) => handleLoginChange('password', e.target.value)}
                placeholder="Enter password"
              />
              {loginErrors.password && <p className="error-text">{loginErrors.password}</p>}
            </div>

            <button className="submit-btn" type="submit">
              Validate & Login
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
