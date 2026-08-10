'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useSession } from 'next-auth/react';
import {
  Camera,
  Trash2,
  CheckCircle2,
  Loader2,
  User,
  Phone,
  Mail,
  MapPin,
  FileText,
  ShieldCheck,
  Save,
  Edit3,
  ArrowLeft,
  Briefcase,
  Building,
  Globe,
  Calendar,
  DollarSign,
  Wallet,
  AtSign,
  Heart
} from 'lucide-react';

const PROFILE_STORAGE_KEY = 'expenso_user_profile';

const CURRENCIES = [
  { code: 'INR (₹)', symbol: '₹', label: 'Indian Rupee (₹)' },
  { code: 'USD ($)', symbol: '$', label: 'US Dollar ($)' },
  { code: 'EUR (€)', symbol: '€', label: 'Euro (€)' },
  { code: 'GBP (£)', symbol: '£', label: 'British Pound (£)' },
  { code: 'AED (د.إ)', symbol: 'د.إ', label: 'UAE Dirham (د.إ)' },
  { code: 'CAD ($)', symbol: 'CA$', label: 'Canadian Dollar ($)' },
  { code: 'AUD ($)', symbol: 'A$', label: 'Australian Dollar ($)' },
];

const GENDERS = ['Prefer not to say', 'Male', 'Female', 'Non-binary', 'Other'];

export default function Profile() {
  const { data: session } = useSession();
  const fileInputRef = useRef(null);

  // View vs Edit Mode
  const [isEditing, setIsEditing] = useState(false);

  // Profile Fields State
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [occupation, setOccupation] = useState('');
  const [company, setCompany] = useState('');
  const [location, setLocation] = useState('');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState('Prefer not to say');
  const [currency, setCurrency] = useState('INR (₹)');
  const [monthlyBudget, setMonthlyBudget] = useState('50000');
  const [website, setWebsite] = useState('');
  const [bio, setBio] = useState('');
  const [avatar, setAvatar] = useState('');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Load Profile from LocalStorage / Session / API
  useEffect(() => {
    const loadProfile = async () => {
      // 1. Try local storage first
      try {
        const cached = localStorage.getItem(PROFILE_STORAGE_KEY);
        if (cached) {
          const p = JSON.parse(cached);
          setName(p.name || '');
          setUsername(p.username || '');
          setEmail(p.email || session?.user?.email || '');
          setPhone(p.phone || '');
          setOccupation(p.occupation || '');
          setCompany(p.company || '');
          setLocation(p.location || '');
          setDob(p.dob || '');
          setGender(p.gender || 'Prefer not to say');
          setCurrency(p.currency || 'INR (₹)');
          setMonthlyBudget(p.monthlyBudget || '50000');
          setWebsite(p.website || '');
          setBio(p.bio || '');
          setAvatar(p.avatar || session?.user?.image || '');
          setLoading(false);
        }
      } catch (e) {}

      // 2. Fetch from backend API
      try {
        const res = await fetch('/api/user/profile');
        if (res.ok) {
          const data = await res.json();
          if (data.profile) {
            const p = data.profile;
            setName(prev => prev || p.name || session?.user?.name || 'User');
            setUsername(prev => prev || p.username || (session?.user?.name ? session.user.name.toLowerCase().replace(/\s+/g, '_') : 'user'));
            setEmail(p.email || session?.user?.email || '');
            setPhone(prev => prev || p.phone || '');
            setOccupation(prev => prev || p.occupation || 'Professional');
            setCompany(prev => prev || p.company || '');
            setLocation(prev => prev || p.location || 'India');
            setDob(prev => prev || p.dob || '');
            setGender(prev => prev || p.gender || 'Prefer not to say');
            setCurrency(prev => prev || p.currency || 'INR (₹)');
            setMonthlyBudget(prev => prev || p.monthlyBudget || '50000');
            setWebsite(prev => prev || p.website || '');
            setBio(prev => prev || p.bio || '');
            setAvatar(prev => prev || p.avatar || session?.user?.image || '');
          }
        }
      } catch (e) {
        console.error('Failed to load profile', e);
      } finally {
        if (!name && session?.user?.name) setName(session.user.name);
        if (!email && session?.user?.email) setEmail(session.user.email);
        if (!avatar && session?.user?.image) setAvatar(session.user.image);
        setLoading(false);
      }
    };

    loadProfile();
  }, [session]);

  // Handle Photo File Upload
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setErrorMsg('Image size should be less than 2MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = (uploadEvent) => {
      const base64 = uploadEvent.target?.result;
      if (base64) {
        setAvatar(base64);
        setErrorMsg('');
      }
    };
    reader.readAsDataURL(file);
  };

  // Remove Photo
  const handleRemovePhoto = () => {
    setAvatar('');
  };

  // Save Profile Changes
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg('Full name cannot be empty');
      return;
    }

    setSaving(true);
    setErrorMsg('');

    const profileData = {
      name: name.trim(),
      username: username.trim() || name.toLowerCase().replace(/\s+/g, '_'),
      email: email || session?.user?.email || '',
      phone: phone.trim(),
      occupation: occupation.trim(),
      company: company.trim(),
      location: location.trim(),
      dob,
      gender,
      currency,
      monthlyBudget: monthlyBudget.trim(),
      website: website.trim(),
      bio: bio.trim(),
      avatar: avatar || '',
    };

    // 1. Save to LocalStorage & dispatch window event for Header
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profileData));
      window.dispatchEvent(new Event('userProfileUpdated'));
    } catch (e) {}

    // 2. Save to Backend API
    try {
      await fetch('/api/user/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profileData),
      });
      setSaveSuccess(true);
      setIsEditing(false); // Switch back to View mode on save
      setTimeout(() => setSaveSuccess(false), 3500);
    } catch (err) {
      console.error('Save profile error:', err);
    } finally {
      setSaving(false);
    }
  };

  const inputCls = {
    background: 'var(--surface)',
    color: 'var(--text)',
    borderColor: 'var(--border)',
  };

  const cardStyle = {
    background: 'var(--surface-muted)',
    borderColor: 'var(--border)',
  };

  // -------------------------------------------------------------
  // VIEW PROFILE MODE (First Screen)
  // -------------------------------------------------------------
  if (!isEditing) {
    return (
      <div className="space-y-6 max-w-3xl">
        {/* Header Title & Edit Action */}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h2 className="text-xl font-bold tracking-tight">User Profile</h2>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
              Manage your personal, professional, and financial account details
            </p>
          </div>

          <button
            onClick={() => { setIsEditing(true); setErrorMsg(''); }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all hover:opacity-90 shadow-xs cursor-pointer"
            style={{ background: 'var(--text)', color: 'var(--bg)' }}
          >
            <Edit3 size={14} />
            <span>Edit Profile</span>
          </button>
        </div>

        {saveSuccess && (
          <div className="p-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 size={16} />
            <span>Profile updated successfully!</span>
          </div>
        )}

        {/* Profile Card Header Banner */}
        <div className="p-6 rounded-2xl border flex items-center gap-5 flex-wrap shadow-2xs relative overflow-hidden" style={cardStyle}>
          <div className="relative">
            {avatar ? (
              <img
                src={avatar}
                alt={name || 'Avatar'}
                className="w-20 h-20 rounded-full object-cover border-2 shadow-sm"
                style={{ borderColor: 'var(--border)' }}
              />
            ) : (
              <div
                className="w-20 h-20 rounded-full flex items-center justify-center text-2xl font-bold shadow-sm"
                style={{ background: 'var(--surface)', color: 'var(--text)', border: '2px solid var(--border)' }}
              >
                {name?.[0]?.toUpperCase() || 'U'}
              </div>
            )}
            <span className="absolute bottom-0 right-0 w-4 h-4 bg-emerald-500 border-2 rounded-full" style={{ borderColor: 'var(--surface)' }} title="Active" />
          </div>

          <div className="space-y-1.5 flex-1 min-w-[220px]">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-bold text-lg">{name || 'User'}</h3>
              {username && (
                <span className="text-xs opacity-60 font-mono">@{username}</span>
              )}
              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-black/5 dark:bg-white/10" style={{ color: 'var(--text-muted)' }}>
                {occupation || 'Personal Account'}
              </span>
            </div>

            <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
              {email || 'No email attached'}
            </p>

            <div className="flex items-center gap-3 text-xs opacity-75 pt-1 flex-wrap">
              {company && (
                <span className="flex items-center gap-1">
                  <Building size={12} />
                  <span>{company}</span>
                </span>
              )}
              {location && (
                <span className="flex items-center gap-1">
                  <MapPin size={12} />
                  <span>{location}</span>
                </span>
              )}
              {currency && (
                <span className="flex items-center gap-1">
                  <Wallet size={12} />
                  <span>{currency}</span>
                </span>
              )}
            </div>
          </div>
        </div>

        {/* 1. Personal Details Section */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider opacity-60 flex items-center gap-1.5">
            <User size={13} />
            <span>Personal Information</span>
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-xl border" style={cardStyle}>
              <p className="text-[11px] font-medium opacity-60">Full Name</p>
              <p className="font-semibold text-xs mt-1">{name || 'Not set'}</p>
            </div>

            <div className="p-3.5 rounded-xl border" style={cardStyle}>
              <p className="text-[11px] font-medium opacity-60">Username</p>
              <p className="font-semibold text-xs mt-1 font-mono">@{username || 'user'}</p>
            </div>

            <div className="p-3.5 rounded-xl border" style={cardStyle}>
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-medium opacity-60">Email Address</p>
                <span className="flex items-center gap-1 text-[10px] text-emerald-500 font-bold">
                  <ShieldCheck size={11} />
                  <span>Verified</span>
                </span>
              </div>
              <p className="font-semibold text-xs mt-1 truncate">{email || 'Not set'}</p>
            </div>

            <div className="p-3.5 rounded-xl border" style={cardStyle}>
              <p className="text-[11px] font-medium opacity-60">Phone Number</p>
              <p className="font-semibold text-xs mt-1">
                {phone ? `+91 ${phone}` : 'Not set'}
              </p>
            </div>

            <div className="p-3.5 rounded-xl border" style={cardStyle}>
              <p className="text-[11px] font-medium opacity-60">Date of Birth</p>
              <p className="font-semibold text-xs mt-1">{dob || 'Not set'}</p>
            </div>

            <div className="p-3.5 rounded-xl border" style={cardStyle}>
              <p className="text-[11px] font-medium opacity-60">Gender</p>
              <p className="font-semibold text-xs mt-1">{gender || 'Not specified'}</p>
            </div>
          </div>
        </div>

        {/* 2. Professional & Financial Preferences */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider opacity-60 flex items-center gap-1.5">
            <Briefcase size={13} />
            <span>Professional & Financial Preferences</span>
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-xl border" style={cardStyle}>
              <p className="text-[11px] font-medium opacity-60">Occupation</p>
              <p className="font-semibold text-xs mt-1">{occupation || 'Not set'}</p>
            </div>

            <div className="p-3.5 rounded-xl border" style={cardStyle}>
              <p className="text-[11px] font-medium opacity-60">Company / University</p>
              <p className="font-semibold text-xs mt-1">{company || 'Not set'}</p>
            </div>

            <div className="p-3.5 rounded-xl border" style={cardStyle}>
              <p className="text-[11px] font-medium opacity-60">Location</p>
              <p className="font-semibold text-xs mt-1">{location || 'Not set'}</p>
            </div>

            <div className="p-3.5 rounded-xl border" style={cardStyle}>
              <p className="text-[11px] font-medium opacity-60">Preferred Currency</p>
              <p className="font-semibold text-xs mt-1">{currency}</p>
            </div>

            <div className="p-3.5 rounded-xl border" style={cardStyle}>
              <p className="text-[11px] font-medium opacity-60">Monthly Budget Goal</p>
              <p className="font-semibold text-xs mt-1">₹{Number(monthlyBudget || 0).toLocaleString()}</p>
            </div>

            <div className="p-3.5 rounded-xl border" style={cardStyle}>
              <p className="text-[11px] font-medium opacity-60">Website / Portfolio</p>
              {website ? (
                <a
                  href={website.startsWith('http') ? website : `https://${website}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-xs mt-1 truncate block text-blue-500 hover:underline"
                >
                  {website}
                </a>
              ) : (
                <p className="font-semibold text-xs mt-1">Not set</p>
              )}
            </div>
          </div>
        </div>

        {/* 3. Bio Section */}
        {bio && (
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider opacity-60 flex items-center gap-1.5">
              <FileText size={13} />
              <span>About / Bio</span>
            </h4>
            <div className="p-4 rounded-xl border leading-relaxed text-xs" style={cardStyle}>
              <p className="whitespace-pre-wrap">{bio}</p>
            </div>
          </div>
        )}
      </div>
    );
  }

  // -------------------------------------------------------------
  // EDIT PROFILE FORM MODE (Shown after clicking "Edit Profile")
  // -------------------------------------------------------------
  return (
    <div className="space-y-6 max-w-3xl">
      {/* Header with Back button */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIsEditing(false)}
            className="p-1.5 rounded-lg border hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
            title="Back to View Profile"
          >
            <ArrowLeft size={16} />
          </button>
          <div>
            <h2 className="text-xl font-bold tracking-tight">Edit Profile</h2>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
              Update your photo, contact info, and preferences
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsEditing(false)}
          className="px-3 py-1.5 text-xs font-semibold rounded-lg border hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
          style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}
        >
          Cancel
        </button>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl border border-red-500/30 bg-red-500/10 text-red-500 text-xs font-semibold">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSaveProfile} className="space-y-6">
        {/* Avatar Section */}
        <div
          className="p-5 rounded-2xl border flex items-center gap-5 flex-wrap shadow-2xs"
          style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}
        >
          <div className="relative group">
            {avatar ? (
              <img
                src={avatar}
                alt={name || 'Avatar'}
                className="w-20 h-20 rounded-full object-cover border-2 shadow-sm"
                style={{ borderColor: 'var(--border)' }}
              />
            ) : (
              <div
                className="w-20 h-20 rounded-full flex items-center justify-center text-2xl font-bold shadow-sm"
                style={{ background: 'var(--surface)', color: 'var(--text)', border: '2px solid var(--border)' }}
              >
                {name?.[0]?.toUpperCase() || 'U'}
              </div>
            )}

            {/* Hidden File Input */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              className="hidden"
            />
          </div>

          <div className="space-y-1.5 flex-1 min-w-[200px]">
            <h3 className="font-bold text-sm">{name || 'Your Name'}</h3>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              {email || 'No email attached'}
            </p>
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg border hover:bg-black/5 dark:hover:bg-white/10 transition-colors flex items-center gap-1.5 cursor-pointer"
                style={{ borderColor: 'var(--border)', color: 'var(--text)', background: 'var(--surface)' }}
              >
                <Camera size={13} />
                <span>Upload Photo</span>
              </button>

              {avatar && (
                <button
                  type="button"
                  onClick={handleRemovePhoto}
                  className="px-2.5 py-1.5 text-xs font-semibold rounded-lg text-red-500 hover:bg-red-500/10 transition-colors flex items-center gap-1 cursor-pointer"
                  title="Remove photo"
                >
                  <Trash2 size={13} />
                  <span>Remove</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* 1. Basic Information */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider opacity-60">Basic Information</h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Full Name */}
            <div>
              <label className="block text-xs font-bold mb-1.5 opacity-75">Full Name *</label>
              <div className="relative">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full border rounded-xl pl-9 pr-4 py-2.5 text-xs font-medium outline-none focus:ring-1 focus:ring-neutral-400 transition-all shadow-2xs"
                  style={inputCls}
                  required
                />
                <User size={14} className="absolute left-3 top-3 opacity-40" />
              </div>
            </div>

            {/* Username */}
            <div>
              <label className="block text-xs font-bold mb-1.5 opacity-75">Username</label>
              <div className="relative">
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                  placeholder="username"
                  className="w-full border rounded-xl pl-9 pr-4 py-2.5 text-xs font-mono outline-none focus:ring-1 focus:ring-neutral-400 transition-all shadow-2xs"
                  style={inputCls}
                />
                <AtSign size={14} className="absolute left-3 top-3 opacity-40" />
              </div>
            </div>

            {/* Date of Birth */}
            <div>
              <label className="block text-xs font-bold mb-1.5 opacity-75">Date of Birth</label>
              <div className="relative">
                <input
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="w-full border rounded-xl pl-9 pr-4 py-2.5 text-xs font-medium outline-none focus:ring-1 focus:ring-neutral-400 transition-all shadow-2xs"
                  style={inputCls}
                />
                <Calendar size={14} className="absolute left-3 top-3 opacity-40" />
              </div>
            </div>

            {/* Gender */}
            <div>
              <label className="block text-xs font-bold mb-1.5 opacity-75">Gender</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full border rounded-xl px-3 py-2.5 text-xs font-medium outline-none focus:ring-1 focus:ring-neutral-400 transition-all shadow-2xs cursor-pointer"
                style={inputCls}
              >
                {GENDERS.map(g => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* 2. Contact & Work Details */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider opacity-60">Contact & Professional Details</h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Email Address */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold opacity-75">Email Address</label>
                <span className="flex items-center gap-1 text-[10px] text-emerald-500 font-semibold">
                  <ShieldCheck size={12} />
                  <span>Verified</span>
                </span>
              </div>
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  readOnly
                  className="w-full border rounded-xl pl-9 pr-4 py-2.5 text-xs font-medium opacity-60 cursor-not-allowed shadow-2xs"
                  style={inputCls}
                />
                <Mail size={14} className="absolute left-3 top-3 opacity-40" />
              </div>
            </div>

            {/* Phone Number */}
            <div>
              <label className="block text-xs font-bold mb-1.5 opacity-75">Phone Number</label>
              <div className="flex shadow-2xs">
                <span
                  className="border border-r-0 rounded-l-xl px-3 py-2.5 text-xs font-semibold flex items-center shrink-0 select-none"
                  style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)', color: 'var(--text-muted)' }}
                >
                  +91
                </span>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Enter 10-digit number"
                  className="flex-1 border rounded-r-xl px-3 py-2.5 text-xs font-medium outline-none focus:ring-1 focus:ring-neutral-400 transition-all"
                  style={inputCls}
                />
              </div>
            </div>

            {/* Occupation */}
            <div>
              <label className="block text-xs font-bold mb-1.5 opacity-75">Occupation / Role</label>
              <div className="relative">
                <input
                  type="text"
                  value={occupation}
                  onChange={(e) => setOccupation(e.target.value)}
                  placeholder="e.g. Software Engineer, Student"
                  className="w-full border rounded-xl pl-9 pr-4 py-2.5 text-xs font-medium outline-none focus:ring-1 focus:ring-neutral-400 transition-all shadow-2xs"
                  style={inputCls}
                />
                <Briefcase size={14} className="absolute left-3 top-3 opacity-40" />
              </div>
            </div>

            {/* Company / University */}
            <div>
              <label className="block text-xs font-bold mb-1.5 opacity-75">Company / University</label>
              <div className="relative">
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="e.g. Tech Corp / University"
                  className="w-full border rounded-xl pl-9 pr-4 py-2.5 text-xs font-medium outline-none focus:ring-1 focus:ring-neutral-400 transition-all shadow-2xs"
                  style={inputCls}
                />
                <Building size={14} className="absolute left-3 top-3 opacity-40" />
              </div>
            </div>

            {/* Location */}
            <div>
              <label className="block text-xs font-bold mb-1.5 opacity-75">Location / City</label>
              <div className="relative">
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. New Delhi, India"
                  className="w-full border rounded-xl pl-9 pr-4 py-2.5 text-xs font-medium outline-none focus:ring-1 focus:ring-neutral-400 transition-all shadow-2xs"
                  style={inputCls}
                />
                <MapPin size={14} className="absolute left-3 top-3 opacity-40" />
              </div>
            </div>

            {/* Website / Portfolio */}
            <div>
              <label className="block text-xs font-bold mb-1.5 opacity-75">Website / Portfolio</label>
              <div className="relative">
                <input
                  type="text"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="e.g. https://portfolio.me"
                  className="w-full border rounded-xl pl-9 pr-4 py-2.5 text-xs font-medium outline-none focus:ring-1 focus:ring-neutral-400 transition-all shadow-2xs"
                  style={inputCls}
                />
                <Globe size={14} className="absolute left-3 top-3 opacity-40" />
              </div>
            </div>
          </div>
        </div>

        {/* 3. Financial Preferences */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider opacity-60">Financial & Currency Preferences</h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Currency */}
            <div>
              <label className="block text-xs font-bold mb-1.5 opacity-75">Preferred Currency</label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full border rounded-xl px-3 py-2.5 text-xs font-semibold outline-none focus:ring-1 focus:ring-neutral-400 transition-all shadow-2xs cursor-pointer"
                style={inputCls}
              >
                {CURRENCIES.map(c => (
                  <option key={c.code} value={c.code}>{c.label}</option>
                ))}
              </select>
            </div>

            {/* Monthly Budget Target */}
            <div>
              <label className="block text-xs font-bold mb-1.5 opacity-75">Monthly Budget Target (₹)</label>
              <div className="relative">
                <input
                  type="number"
                  value={monthlyBudget}
                  onChange={(e) => setMonthlyBudget(e.target.value)}
                  placeholder="e.g. 50000"
                  className="w-full border rounded-xl pl-9 pr-4 py-2.5 text-xs font-medium outline-none focus:ring-1 focus:ring-neutral-400 transition-all shadow-2xs"
                  style={inputCls}
                />
                <Wallet size={14} className="absolute left-3 top-3 opacity-40" />
              </div>
            </div>
          </div>
        </div>

        {/* 4. Bio / About */}
        <div className="space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider opacity-75">
            About / Bio
          </label>
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Tell something about yourself, your hobbies, or financial goals..."
            rows={3}
            className="w-full border rounded-xl p-3 text-xs font-medium outline-none focus:ring-1 focus:ring-neutral-400 transition-all shadow-2xs resize-none leading-relaxed"
            style={inputCls}
          />
        </div>

        {/* Submit Buttons */}
        <div className="pt-3 border-t flex justify-end gap-2" style={{ borderColor: 'var(--border)' }}>
          <button
            type="button"
            onClick={() => setIsEditing(false)}
            className="px-4 py-2.5 rounded-xl text-xs font-semibold border hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-xl text-xs font-bold transition-all hover:opacity-90 shadow-xs cursor-pointer flex items-center gap-2 disabled:opacity-50"
            style={{ background: 'var(--text)', color: 'var(--bg)' }}
          >
            {saving ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                <span>Saving Changes...</span>
              </>
            ) : (
              <>
                <Save size={14} />
                <span>Save Changes</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
