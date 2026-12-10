import React, { useEffect, useState } from 'react';
import { Lock, LogIn, UserPlus, AlertCircle, ShieldCheck, Eye, EyeOff, Stethoscope, HeartHandshake, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const DEMO_ACCOUNTS = [
  {
    label: 'Hospital Admin',
    desc: 'Match & approve',
    email: 'admin@organease.in',
    role: 'hospital_admin',
    icon: Stethoscope,
  },
  {
    label: 'Donor',
    desc: 'Pledge & HLA',
    email: 'donor@organease.in',
    role: 'donor',
    icon: HeartHandshake,
  },
  {
    label: 'Recipient',
    desc: 'Waitlist status',
    email: 'recipient@organease.in',
    role: 'recipient',
    icon: Users,
  },
];

export default function AuthGate({ requiredRoleLabel, defaultRole = 'donor', onSuccess }) {
  const { login, register } = useAuth();
  const { showToast } = useToast();
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState(defaultRole);
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [organNeeded, setOrganNeeded] = useState('Kidney');
  const [location, setLocation] = useState('New Delhi, Delhi');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (defaultRole) {
      setRole(defaultRole);
    }
  }, [defaultRole]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      let signedInUser;
      if (mode === 'login') {
        signedInUser = await login(email, password);
        showToast(`Welcome back, ${signedInUser.full_name}`, { type: 'success', title: 'Signed In' });
      } else {
        signedInUser = await register({
          email,
          password,
          full_name: fullName,
          role,
          blood_group: bloodGroup,
          organ_needed: role === 'recipient' ? organNeeded : null,
          organs_pledged: role === 'donor' ? ['Kidney'] : null,
          location,
        });
        showToast(`Account created for ${signedInUser.full_name}`, { type: 'success', title: 'Registration Complete' });
      }
      if (onSuccess) onSuccess(signedInUser);
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async (demoEmail, label) => {
    setError('');
    setSubmitting(true);
    try {
      const signedInUser = await login(demoEmail, 'OrganEase@2026');
      showToast(`Signed in as demo ${label}`, { type: 'success', title: 'Demo Session Active' });
      if (onSuccess) onSuccess(signedInUser);
    } catch (err) {
      setError(err.message || 'Demo sign-in failed. Please ensure the OrganSync server is running.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto my-8 clinical-card rounded-3xl p-6 sm:p-8 space-y-6 animate-fadeIn">
      <div className="text-center space-y-2">
        <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 border border-teal-200/70 flex items-center justify-center mx-auto">
          <Lock className="w-5 h-5" />
        </div>
        <h2 className="text-xl font-extrabold text-slate-900">
          {mode === 'login' ? 'Sign In to OrganSync' : 'Create OrganSync Account'}
        </h2>
        <p className="text-xs text-slate-500">
          {requiredRoleLabel
            ? `Clinical authentication required to access ${requiredRoleLabel}.`
            : 'Authenticate with your clinical, donor, or recipient credentials.'}
        </p>
      </div>

      {/* Mode Switch Tabs */}
      <div className="grid grid-cols-2 bg-slate-100 p-1 rounded-xl border border-slate-200/70 text-xs font-bold">
        <button
          type="button"
          onClick={() => {
            setMode('login');
            setError('');
          }}
          className={`py-2 rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            mode === 'login' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <LogIn className="w-3.5 h-3.5" />
          Sign In
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('register');
            setError('');
          }}
          className={`py-2 rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            mode === 'register' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <UserPlus className="w-3.5 h-3.5" />
          Register
        </button>
      </div>

      {error && (
        <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === 'register' && (
          <>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">Full Name</label>
              <input
                type="text"
                required
                minLength={2}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Dr. Ananya Rao"
                className="w-full text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">Portal Role</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 font-semibold focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  <option value="donor">Donor</option>
                  <option value="recipient">Recipient</option>
                  <option value="hospital_admin">Hospital Admin</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">Blood Group</label>
                <select
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value)}
                  className="w-full text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 font-semibold focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((bg) => (
                    <option key={bg} value={bg}>{bg}</option>
                  ))}
                </select>
              </div>
            </div>

            {role === 'recipient' && (
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">Organ Needed</label>
                <select
                  value={organNeeded}
                  onChange={(e) => setOrganNeeded(e.target.value)}
                  className="w-full text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 font-semibold focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  {['Kidney', 'Liver', 'Heart', 'Lungs', 'Pancreas', 'Cornea'].map((org) => (
                    <option key={org} value={org}>{org}</option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">City / Hospital Location</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
          </>
        )}

        <div>
          <label className="text-xs font-bold text-slate-700 block mb-1.5">Email Address</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@organease.in"
            className="w-full text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        <div>
          <label className="text-xs font-bold text-slate-700 block mb-1.5">Password</label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              required
              minLength={mode === 'register' ? 8 : 1}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={mode === 'register' ? 'Minimum 8 characters' : 'Enter your password'}
              className="w-full text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl pl-3.5 pr-10 py-2.5 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white font-bold text-xs sm:text-sm shadow-sm shadow-teal-700/20 transition-all cursor-pointer"
        >
          {submitting
            ? 'Authenticating...'
            : mode === 'login'
              ? 'Sign In'
              : 'Create Account & Continue'}
        </button>
      </form>

      {/* Prototype Demo Accounts */}
      <div className="pt-4 border-t border-slate-100 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
            <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
            Quick Demo Access (1-Click)
          </div>
          <span className="text-[10px] font-mono text-slate-400">Role-Verified</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {DEMO_ACCOUNTS.map((demo) => {
            const DemoIcon = demo.icon;
            return (
              <button
                key={demo.email}
                type="button"
                disabled={submitting}
                onClick={() => handleDemoLogin(demo.email, demo.label)}
                className="p-2.5 rounded-xl bg-slate-50 hover:bg-teal-50/70 border border-slate-200 hover:border-teal-300 text-left transition-all cursor-pointer group"
              >
                <div className="flex items-center gap-1.5">
                  <DemoIcon className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                  <span className="text-[11px] font-bold text-slate-900 group-hover:text-teal-800">{demo.label}</span>
                </div>
                <span className="text-[10px] text-slate-500 block mt-0.5">{demo.desc}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
