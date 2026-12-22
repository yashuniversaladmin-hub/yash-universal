'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/context/StoreContext';
import { CustomerApiError } from '@/lib/customer-api';

type AuthMode = 'login' | 'register';

export default function LoginPage() {
  const { lang, login, register } = useStore();
  const ar = lang === 'ar';
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'register') {
        if (!consent) throw new Error(ar ? 'يرجى الموافقة على الشروط.' : 'Please accept the terms to continue.');
        await register({ name, email, phone, password });
      } else {
        await login(identifier, password);
      }
      router.replace('/account');
    } catch (reason) {
      if (reason instanceof CustomerApiError) {
        if (reason.status === 0) {
          setError(ar
            ? 'تعذر الاتصال بالخادم. تحقق من تشغيل واجهة API وإعداد عنوانها.'
            : 'Could not connect to the server. Check that the API is running and its URL is configured correctly.');
        } else if (reason.status === 400 || reason.status === 422) {
          setError(ar
            ? `يرجى التحقق من البيانات المدخلة: ${reason.message}`
            : `Please check the information you entered: ${reason.message}`);
        } else if (reason.status === 429) {
          setError(ar
            ? 'محاولات كثيرة. يرجى الانتظار قليلاً ثم المحاولة مرة أخرى.'
            : 'Too many attempts. Please wait a moment and try again.');
        } else if (reason.status >= 500) {
          setError(ar
            ? 'حدث خطأ في الخادم أثناء معالجة الطلب. يرجى المحاولة لاحقاً.'
            : 'The server could not process your request. Please try again later.');
        } else {
          setError(reason.message);
        }
      } else {
        setError(reason instanceof Error ? reason.message : (ar ? 'تعذر تسجيل الدخول.' : 'Unable to sign in.'));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md space-y-5 rounded-2xl border border-[#D8E0EA] bg-white p-6">
      <div>
        <h1 className="text-xl font-bold text-[#17365D]">
          {mode === 'login' ? (ar ? 'تسجيل الدخول' : 'Sign in') : (ar ? 'إنشاء حساب' : 'Create account')}
        </h1>
        <p className="mt-1 text-sm text-[#5B6573]">
          {ar
            ? 'استخدم بريدك الإلكتروني أو رقم هاتفك وكلمة المرور.'
            : 'Use your email or phone number and password. Membership is created with your account.'}
        </p>
      </div>

      <form onSubmit={submit} className="space-y-4">
        {mode === 'register' ? (
          <>
            <label className="block text-xs font-medium text-[#5B6573]">
              {ar ? 'الاسم الكامل' : 'Full name'}
              <input value={name} onChange={(event) => setName(event.target.value)} minLength={2} maxLength={160} required className="mt-1 w-full rounded-lg border border-[#D8E0EA] px-3 py-2 text-sm" />
            </label>
            <label className="block text-xs font-medium text-[#5B6573]">
              {ar ? 'البريد الإلكتروني' : 'Email'}
              <input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required className="mt-1 w-full rounded-lg border border-[#D8E0EA] px-3 py-2 text-sm" />
            </label>
            <label className="block text-xs font-medium text-[#5B6573]">
              {ar ? 'رقم الهاتف' : 'Phone'}
              <input type="tel" autoComplete="tel" value={phone} onChange={(event) => setPhone(event.target.value)} required className="mt-1 w-full rounded-lg border border-[#D8E0EA] px-3 py-2 text-sm" />
            </label>
          </>
        ) : (
          <label className="block text-xs font-medium text-[#5B6573]">
            {ar ? 'البريد الإلكتروني أو الهاتف' : 'Email or phone'}
            <input autoComplete="username" value={identifier} onChange={(event) => setIdentifier(event.target.value)} required className="mt-1 w-full rounded-lg border border-[#D8E0EA] px-3 py-2 text-sm" />
          </label>
        )}

        <label className="block text-xs font-medium text-[#5B6573]">
          {ar ? 'كلمة المرور' : 'Password'}
          <input type="password" autoComplete={mode === 'register' ? 'new-password' : 'current-password'} value={password} onChange={(event) => setPassword(event.target.value)} minLength={12} maxLength={128} required className="mt-1 w-full rounded-lg border border-[#D8E0EA] px-3 py-2 text-sm" />
          {mode === 'register' && <span className="mt-1 block text-[11px]">12 characters minimum.</span>}
        </label>

        {mode === 'register' && (
          <label className="flex items-start gap-2 text-xs text-[#5B6573]">
            <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-0.5" />
            <span>{ar ? 'أوافق على الشروط والأحكام وسياسة الخصوصية' : 'I agree to the Terms & Conditions and Privacy Notice'}</span>
          </label>
        )}

        {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-[#C43D3D]">{error}</p>}
        <button disabled={submitting || (mode === 'register' && !consent)} className="w-full rounded-lg bg-[#2563EB] py-2.5 text-sm font-semibold text-white disabled:opacity-50">
          {submitting ? (ar ? 'جارٍ المعالجة...' : 'Please wait…') : mode === 'login' ? (ar ? 'تسجيل الدخول' : 'Sign in') : (ar ? 'إنشاء الحساب والعضوية' : 'Create account and membership')}
        </button>
      </form>

      <button
        type="button"
        onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}
        className="w-full text-sm font-semibold text-[#2563EB]"
      >
        {mode === 'login'
          ? (ar ? 'ليس لديك حساب؟ أنشئ حساباً' : 'New customer? Create an account')
          : (ar ? 'لديك حساب؟ تسجيل الدخول' : 'Already registered? Sign in')}
      </button>
    </div>
  );
}
