'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiPost, ApiError } from '@/lib/api';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await apiPost('/auth/login', { email, password });
      router.replace('/');
    } catch (requestError) {
      setError(
        requestError instanceof ApiError
          ? requestError.message
          : 'Unable to reach the API. Check that the backend is running.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-md rounded-2xl border border-[#D8E0EA] bg-white p-6 space-y-5">
      <div>
        <div className="text-xs font-mono text-[#2563EB]">AD-01</div>
        <h1 className="text-xl font-bold text-[#17365D]">Admin Dashboard Sign In</h1>
        <p className="text-xs text-[#5B6573] mt-1">Sign in with your provisioned administrator account.</p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4 text-sm">
        <div>
          <label className="block text-xs font-medium text-[#5B6573] mb-1">Staff Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border border-[#D8E0EA] px-3 py-2"
            required
            autoComplete="username"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#5B6573] mb-1">Password</label>
          <input
            type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-lg border border-[#D8E0EA] px-3 py-2"
            required
          minLength={12}
          autoComplete="current-password"
          />
        </div>
        {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs text-[#C43D3D]">{error}</p>}
        <button type="submit" disabled={submitting} className="w-full rounded-lg bg-[#17365D] disabled:opacity-60 text-white py-2.5 font-semibold cursor-pointer">
          {submitting ? 'Signing in…' : 'Sign In to Control Panel'}
        </button>
      </form>
    </div>
  );
}
