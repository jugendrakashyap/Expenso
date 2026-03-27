'use client'
import { useState } from 'react';
import Link from 'next/link';
import axios from 'axios';
import ExpensoLogo from '@/components/ExpensoLogo';

export default function SignupPage() {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: '',
    });

    const [errors, setErrors] = useState({});

    const validateForm = () => {
        const newErrors = {};

        // Full Name validation
        if (!formData.name.trim()) {
            newErrors.name = "Full name is required";
        }

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!formData.email.trim()) {
            newErrors.email = "Email is required";
        } else if (!emailRegex.test(formData.email)) {
            newErrors.email = "Please enter a valid email address";
        }

        // Phone number validation (basic)
        if (!formData.phone.trim()) {
            newErrors.phone = "Phone number is required";
        } else if (!/^\+?[\d\s\-\(\)]{10,}$/.test(formData.phone)) {
            newErrors.phone = "Please enter a valid phone number";
        }

        // Password validation
        if (!formData.password) {
            newErrors.password = "Password is required";
        } else if (formData.password.length < 6) {
            newErrors.password = "Password must be at least 6 characters long";
        }

        // Confirm Password validation
        if (!formData.confirmPassword) {
            newErrors.confirmPassword = "Please confirm your password";
        } else if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = "Passwords do not match";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (validateForm()) {
            console.log('Form submitted:', formData);
            axios.post(`${process.env.NEXT_PUBLIC_API_URL}/auth/signup`, formData)
                .then(res => {
                    if (res.status === 200)
                        window.location.href = '/login'
                })
                .catch(err => {
                    console.log(err)
                })
        }
    };

    return (
        <div className="w-full min-h-screen flex items-center justify-center p-6" style={{ background: 'var(--bg)' }}>
            {/* The Main Card - Matching Expenso Dashboard Style */}
            <div className="max-w-md w-full rounded-[2rem] shadow-xl p-10 border" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>

                <div className="flex flex-col items-center mb-8">
                    <ExpensoLogo size={56} />
                    <h1 className="text-2xl font-bold mt-3">Expenso</h1>
                    <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Create your account to get started.</p>
                </div>

                {/* Signup Form */}
                <form className="space-y-4">

                    {/* Full Name */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 ml-1 mb-1">Full Name</label>
                        <input
                            type="text"
                            placeholder="John Doe"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#00B359] focus:bg-white focus:border-transparent outline-none transition-all placeholder:text-gray-400"
                        />
                    </div>

                    {/* Email Address */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 ml-1 mb-1">Email Address</label>
                        <input
                            type="email"
                            placeholder="name@example.com"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#00B359] focus:bg-white focus:border-transparent outline-none transition-all placeholder:text-gray-400"
                        />
                    </div>

                    {/* Phone Number */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 ml-1 mb-1">Phone Number</label>
                        <input
                            type="tel"
                            placeholder="+1 (555) 000-0000"
                            value={formData.phone}
                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#00B359] focus:bg-white focus:border-transparent outline-none transition-all placeholder:text-gray-400"
                        />
                    </div>

                    {/* Password */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 ml-1 mb-1">Password</label>
                        <input
                            type="password"
                            placeholder="••••••••"
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#00B359] focus:bg-white focus:border-transparent outline-none transition-all placeholder:text-gray-400"
                        />
                    </div>

                    {/* Confirm Password */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 ml-1 mb-1">Confirm Password</label>
                        <input
                            type="password"
                            placeholder="••••••••"
                            value={formData.confirmPassword}
                            onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#00B359] focus:bg-white focus:border-transparent outline-none transition-all placeholder:text-gray-400"
                        />
                    </div>

                    {errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{errors.confirmPassword}</p>}
                    {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
                    {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
                    {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                    {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                    {/* Terms and Conditions Checkbox */}
                    <div className="flex items-start mt-4">
                        <div className="flex items-center h-5">
                            <input
                                id="terms"
                                type="checkbox"
                                className="w-4 h-4 border-gray-200 rounded focus:ring-[#00B359]"
                            />
                        </div>
                        <div className="ml-3 text-sm">
                            <label htmlFor="terms" className="font-medium text-gray-700">
                                I agree to the <a href="#" className="text-[#7030A0] hover:underline">Terms of Service</a> and <a href="#" className="text-[#7030A0] hover:underline">Privacy Policy</a>
                            </label>
                        </div>
                    </div>

                    {/* Primary Action Button */}
                    <button
                        type="submit"
                        onClick={handleSubmit}
                        className="w-full bg-[#00B359] text-white font-bold py-4 rounded-xl hover:bg-green-600 transition-colors shadow-lg shadow-green-100 mt-4"
                    >
                        Create Account
                    </button>
                </form>

                {/* Footer Link */}
                <div className="mt-8 text-center text-sm">
                    <span className="text-gray-500 font-medium">Already have an account? </span>
                    <Link href="/login" className="text-[#7030A0] font-bold hover:underline">
                        Login
                    </Link>
                </div>
            </div>
        </div>
    );
}