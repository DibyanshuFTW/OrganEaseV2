import React, { useState } from 'react';
import { Lock, LogIn, UserPlus, AlertCircle, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const DEMO_ACCOUNTS = [
  { label: 'Hospital Admin', email: 'admin@organease.in', role: 'hospital_admin' },
  { label: 'Donor', email: 'donor@organease.in', role: 'donor' },
  { label: 'Recipient', email: 'recipient@organease.in', role: 'recipient' },
];

export default function AuthGate({ requiredRoleLabel, onSuccess }) {
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState('donor');
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [organNeeded, setOrganNeeded] = useState('Kidney');
  const [location, setLocation] = useState('New Delhi, Delhi');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      let signedInUser;
      if (mode === 'login') {
        signedInUser = await login(email, password);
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
      }
      if (onSuccess) onSuccess(signedInUser);
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async (demoEmail) => {
    setError('');
    setSubmitting(true);
    try {
      const signedInUser = await login(demoEmail, 'OrganEase@2026');
      if (onSuccess) onSuccess(signedInUser);
    } catch (err) {
      setError(err.message || 'Demo sign-in failed. Make sure the FastAPI server is running.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto my-8 bg-white rounded-3xl border border-black/8 shadow-[0_8px_32px_rgba(0,0,0,0.06)] p-6 sm:p-8 space-y-6">
      <div className="text-center space-y-2">
        <div className="w-12 h-12 rounded-2xl bg-[#FFF2ED] text-[#FF4D12] flex items-center justify-center mx-auto">
          <Lock className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-black text-[#111111]">
          {mode === 'login' ? 'Sign In to OrganEase' : 'Create OrganEase Account'}
        </h2>
        <p className="text-xs text-neutral-500">
          {requiredRoleLabel
            ? `Authentication required to access ${requiredRoleLabel}.`
            : 'Authenticate with your clinical or registry credentials.'}
        </p>
      </div>

      {/* Mode Switch Tabs */}
      <div className="grid grid-cols-2 bg-[#FAF4EC] p-1 rounded-full border border-black/5 text-xs font-bold">
        <button
          type="button"
          onClick={() => {
            setMode('login');
            setError('');
          }}
          className={`py-2 rounded-full transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            mode === 'login' ? 'bg-[#111111] text-white shadow-xs' : 'text-neutral-600'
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
          className={`py-2 rounded-full transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            mode === 'register' ? 'bg-[#111111] text-white shadow-xs' : 'text-neutral-600'
          }`}
        >
          <UserPlus className="w-3.5 h-3.5" />
          Register
        </button>
      </div>

      {error && (
        <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === 'register' && (
          <>
            <div>
              <label className="text-xs font-bold text-neutral-700 block mb-1">Full Name</label>
              <input
                type="text"
                required
                minLength={2}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Dr. Ananya Rao"
                className="w-full text-xs bg-[#FAF4EC] border border-black/10 rounded-2xl px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#FF4D12]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-neutral-700 block mb-1">Role</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full text-xs bg-[#FAF4EC] border border-black/10 rounded-2xl px-3 py-2.5 font-semibold focus:outline-none focus:ring-2 focus:ring-[#FF4D12]"
                >
                  <option value="donor">Donor</option>
                  <option value="recipient">Recipient</option>
                  <option value="hospital_admin">Hospital Admin</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-neutral-700 block mb-1">Blood Group</label>
                <select
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value)}
                  className="w-full text-xs bg-[#FAF4EC] border border-black/10 rounded-2xl px-3 py-2.5 font-semibold focus:outline-none focus:ring-2 focus:ring-[#FF4D12]"
                >
                  {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((bg) => (
                    <option key={bg} value={bg}>{bg}</option>
                  ))}
                </select>
              </div>
            </div>

            {role === 'recipient' && (
              <div>
                <label className="text-xs font-bold text-neutral-700 block mb-1">Organ Needed</label>
                <select
                  value={organNeeded}
                  onChange={(e) => setOrganNeeded(e.target.value)}
                  className="w-full text-xs bg-[#FAF4EC] border border-black/10 rounded-2xl px-3 py-2.5 font-semibold focus:outline-none focus:ring-2 focus:ring-[#FF4D12]"
                >
                  {['Kidney', 'Liver', 'Heart', 'Lungs', 'Pancreas', 'Cornea'].map((org) => (
                    <option key={org} value={org}>{org}</option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="text-xs font-bold text-neutral-700 block mb-1">City / Hospital Location</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full text-xs bg-[#FAF4EC] border border-black/10 rounded-2xl px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#FF4D12]"
              />
            </div>
          </>
        )}

        <div>
          <label className="text-xs font-bold text-neutral-700 block mb-1">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@organease.in"
            className="w-full text-xs bg-[#FAF4EC] border border-black/10 rounded-2xl px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#FF4D12]"
          />
        </div>

        <div>
          <label className="text-xs font-bold text-neutral-700 block mb-1">Password</label>
          <input
            type="password"
            required
            minLength={mode === 'register' ? 8 : 1}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={mode === 'register' ? 'Minimum 8 characters' : 'Enter your password'}
            className="w-full text-xs bg-[#FAF4EC] border border-black/10 rounded-2xl px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#FF4D12]"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3 rounded-full bg-[#FF4D12] hover:bg-[#E03E05] disabled:opacity-60 text-white font-bold text-xs sm:text-sm shadow-md transition-all cursor-pointer"
        >
          {submitting
            ? 'Authenticating...'
            : mode === 'login'
              ? 'Sign In'
              : 'Create Account & Continue'}
        </button>
      </form>

      {/* Prototype Demo Accounts */}
      <div className="pt-4 border-t border-black/5 space-y-2.5">
        <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-neutral-500">
          <ShieldCheck className="w-3.5 h-3.5 text-[#FF4D12]" />
          Seeded Demo Accounts (JWT Auth)
        </div>
        <div className="grid grid-cols-3 gap-2">
          {DEMO_ACCOUNTS.map((demo) => (
            <button
              key={demo.email}
              type="button"
              disabled={submitting}
              onClick={() => handleDemoLogin(demo.email)}
              className="px-2.5 py-2 rounded-2xl bg-[#FAF4EC] hover:bg-[#FFF2ED] border border-black/10 hover:border-[#FF4D12]/40 text-[11px] font-bold text-[#111111] transition-colors cursor-pointer"
            >
              {demo.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
