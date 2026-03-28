import React, { useState } from 'react';
import { X, Loader2, Eye, EyeOff, Settings, GraduationCap, Shield, Wrench } from 'lucide-react';
import { useGoogleLogin } from '@react-oauth/google';
import { useAuth } from '../../contexts/AuthContext';
import { User } from '../../types';
import { resetPasswordByPhone, sendPasswordResetOtp, verifyPasswordResetOtp } from '../../services/api';
import { handleGoogleLogin } from '../../services/googleOAuth';
import toast from 'react-hot-toast';

interface AuthModalProps {
  initialMode?: 'login' | 'register';
  onClose: () => void;
}

const roles: { value: User['role']; label: string; icon: React.ElementType; description: string }[] = [
  { value: 'student', label: 'Student', icon: GraduationCap, description: 'Access resources and manage bookings' },
  { value: 'administrator', label: 'Administrator', icon: Shield, description: 'Oversee all campus operations' },
  { value: 'technician', label: 'Technician', icon: Wrench, description: 'Handle maintenance and support tickets' },
];

export default function AuthModal({ initialMode = 'login', onClose }: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [maskedPhone, setMaskedPhone] = useState('');
  const [forgotData, setForgotData] = useState({
    email: '',
    otp: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [registerData, setRegisterData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'student' as User['role'],
    university: '',
    whatsappNumber: '',
  });

  const { login, register } = useAuth();

  const googleLogin = useGoogleLogin({
    onSuccess: async (codeResponse) => {
      setGoogleLoading(true);
      try {
        // Get access token
        const accessToken = codeResponse.access_token;
        
        // Send access token to backend for verification
        // Backend will verify token with Google and create/retrieve user
        const result = await handleGoogleLogin(accessToken);
        if (result.success) {
          toast.success(`Welcome ${result.user.name}!`);
          setTimeout(() => onClose(), 500);
        }
      } catch (error) {
        console.error('Google login error:', error);
        toast.error('Failed to login with Google');
      } finally {
        setGoogleLoading(false);
      }
    },
    onError: () => {
      setGoogleLoading(false);
      toast.error('Google login failed');
    },
    flow: 'implicit',
    scope: 'openid email profile', // Ensure we get id_token and user info
  });

  const isAllowedUniversityEmail = (email: string) => {
    const normalized = email.trim().toLowerCase();
    if (!normalized.includes('@')) return false;
    if (normalized.endsWith('@my.sliit.lk')) return true;
    if (normalized.endsWith('@campushub.lk')) return true;
    return normalized.endsWith('.edu') || normalized.includes('.ac.');
  };

  const isValidWhatsAppNumber = (value: string) => /^\+?[0-9]{9,15}$/.test(value.trim());

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(loginData.email, loginData.password);
      onClose();
    } catch {
      // error shown by context
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (registerData.password !== registerData.confirmPassword) {
      return;
    }
    if (!isAllowedUniversityEmail(registerData.email)) {
      return;
    }
    if (!registerData.university.trim() || !isValidWhatsAppNumber(registerData.whatsappNumber)) {
      return;
    }
    setLoading(true);
    try {
      await register(
        registerData.name,
        registerData.email,
        registerData.password,
        registerData.role,
        registerData.university,
        registerData.whatsappNumber
      );
      onClose();
    } catch {
      // error shown by context
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async () => {
    const email = forgotData.email.trim().toLowerCase();
    if (!email) {
      toast.error('Enter your email');
      return;
    }
    setOtpLoading(true);
    try {
      const data = await sendPasswordResetOtp({ email });
      setMaskedPhone(String(data?.phone || ''));
      toast.success(String(data?.message || 'OTP sent to registered WhatsApp'));
    } catch {
      toast.error('Failed to send OTP');
    } finally {
      setOtpLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    const email = forgotData.email.trim().toLowerCase();
    const otp = forgotData.otp.trim();
    if (!email || !otp) {
      toast.error('Enter email and OTP');
      return;
    }
    setOtpLoading(true);
    try {
      await verifyPasswordResetOtp({ email, otp });
      setOtpVerified(true);
      toast.success('OTP verified');
    } catch {
      toast.error('OTP verification failed');
    } finally {
      setOtpLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpVerified) {
      toast.error('Verify OTP first');
      return;
    }
    if (forgotData.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    if (forgotData.newPassword !== forgotData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    setOtpLoading(true);
    try {
      await resetPasswordByPhone({
        email: forgotData.email.trim().toLowerCase(),
        otp: forgotData.otp.trim(),
        newPassword: forgotData.newPassword,
      });
      toast.success('Password reset successful. Please sign in.');
      setForgotOpen(false);
      setOtpVerified(false);
      setMaskedPhone('');
      setForgotData({ email: '', otp: '', newPassword: '', confirmPassword: '' });
    } catch {
      toast.error('Password reset failed');
    } finally {
      setOtpLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-[#0EA5E9] rounded-xl flex items-center justify-center">
              <Settings className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-[#111827] text-lg">Campus Hub</span>
          </div>
          <button
            onClick={onClose}
            aria-label="Close authentication dialog"
            title="Close"
            className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex border-b border-gray-100">
          <button
            onClick={() => setMode('login')}
            className={`flex-1 py-3 text-sm font-semibold transition-colors ${
              mode === 'login'
                ? 'text-[#0EA5E9] border-b-2 border-[#0EA5E9]'
                : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => setMode('register')}
            className={`flex-1 py-3 text-sm font-semibold transition-colors ${
              mode === 'register'
                ? 'text-[#0EA5E9] border-b-2 border-[#0EA5E9]'
                : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            Create Account
          </button>
        </div>

        <div className="p-6">
          {mode === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <p className="text-[#111827] font-semibold text-xl mb-1">Welcome back</p>
                <p className="text-gray-500 text-sm mb-6">Sign in to access your campus hub</p>
              </div>

              {/* Google Sign-In Button */}
              <button
                type="button"
                onClick={() => googleLogin()}
                disabled={googleLoading}
                className="w-full flex items-center justify-center gap-3 px-4 py-2.5 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors disabled:opacity-60 font-semibold text-sm"
              >
                {googleLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path fill="#1f2937" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#1f2937" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#1f2937" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="#1f2937" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                )}
                {googleLoading ? 'Signing in...' : 'Sign in with Google'}
              </button>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-200"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white text-gray-500">Or continue with email</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#374151] mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  value={loginData.email}
                  onChange={e => setLoginData(p => ({ ...p, email: e.target.value }))}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#0EA5E9] focus:border-transparent outline-none transition-all text-sm"
                  placeholder="you@campus.edu"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#374151] mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={loginData.password}
                    onChange={e => setLoginData(p => ({ ...p, password: e.target.value }))}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#0EA5E9] focus:border-transparent outline-none transition-all text-sm pr-10"
                    placeholder="Enter your password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(s => !s)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    title={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#0EA5E9] text-white py-2.5 rounded-xl font-semibold hover:bg-[#0284C7] transition-colors flex items-center justify-center gap-2 disabled:opacity-60 mt-2"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                {loading ? 'Signing In...' : 'Sign In'}
              </button>
              <p className="text-center text-sm text-gray-500 pt-2">
                Don't have an account?{' '}
                <button
                  type="button"
                  onClick={() => setMode('register')}
                  className="text-[#0EA5E9] font-medium hover:underline"
                >
                  Create one
                </button>
              </p>
              <p className="text-center text-sm text-gray-500">
                Forgot password?{' '}
                <button
                  type="button"
                  onClick={() => setForgotOpen(true)}
                  className="text-[#0EA5E9] font-medium hover:underline"
                >
                  Reset via WhatsApp OTP
                </button>
              </p>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <p className="text-[#111827] font-semibold text-xl mb-1">Get started</p>
                <p className="text-gray-500 text-sm mb-6">Create your account to access the campus hub</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#374151] mb-1.5">Full Name</label>
                <input
                  type="text"
                  value={registerData.name}
                  onChange={e => setRegisterData(p => ({ ...p, name: e.target.value }))}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#0EA5E9] focus:border-transparent outline-none transition-all text-sm"
                  placeholder="Your full name"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#374151] mb-1.5">Email Address</label>
                <input
                  type="email"
                  value={registerData.email}
                  onChange={e => setRegisterData(p => ({ ...p, email: e.target.value }))}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#0EA5E9] focus:border-transparent outline-none transition-all text-sm"
                  placeholder="you@campus.edu"
                  required
                />
                {registerData.email && !isAllowedUniversityEmail(registerData.email) ? (
                  <p className="mt-1 text-xs text-red-500">
                    Use a university email (for example: `@my.sliit.lk`, `@campushub.lk`, `.edu`, or `.ac` domain).
                  </p>
                ) : null}
              </div>
              <div>
                <label className="block text-sm font-medium text-[#374151] mb-1.5">University</label>
                <input
                  type="text"
                  value={registerData.university}
                  onChange={e => setRegisterData(p => ({ ...p, university: e.target.value }))}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#0EA5E9] focus:border-transparent outline-none transition-all text-sm"
                  placeholder="Campus Hub"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#374151] mb-1.5">WhatsApp Number</label>
                <input
                  type="tel"
                  value={registerData.whatsappNumber}
                  onChange={e => setRegisterData(p => ({ ...p, whatsappNumber: e.target.value }))}
                  className={`w-full px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-[#0EA5E9] focus:border-transparent outline-none transition-all text-sm ${
                    registerData.whatsappNumber && !isValidWhatsAppNumber(registerData.whatsappNumber)
                      ? 'border-red-300 bg-red-50'
                      : 'border-gray-200'
                  }`}
                  placeholder="+94771234567"
                  required
                />
                {registerData.whatsappNumber && !isValidWhatsAppNumber(registerData.whatsappNumber) ? (
                  <p className="mt-1 text-xs text-red-500">Enter a valid WhatsApp number (9-15 digits, optional +).</p>
                ) : null}
              </div>
              <div>
                <label className="block text-sm font-medium text-[#374151] mb-2">I am a...</label>
                <div className="grid grid-cols-3 gap-2">
                  {roles.map(({ value, label, icon: Icon }) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setRegisterData(p => ({ ...p, role: value }))}
                      className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all text-xs font-medium ${
                        registerData.role === value
                          ? 'border-[#0EA5E9] bg-[#0EA5E9]/5 text-[#0EA5E9]'
                          : 'border-gray-200 text-gray-500 hover:border-gray-300'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#374151] mb-1.5">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={registerData.password}
                    onChange={e => setRegisterData(p => ({ ...p, password: e.target.value }))}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#0EA5E9] focus:border-transparent outline-none transition-all text-sm pr-10"
                    placeholder="At least 6 characters"
                    required
                    minLength={6}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(s => !s)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    title={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#374151] mb-1.5">Confirm Password</label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={registerData.confirmPassword}
                  onChange={e => setRegisterData(p => ({ ...p, confirmPassword: e.target.value }))}
                  className={`w-full px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-[#0EA5E9] focus:border-transparent outline-none transition-all text-sm ${
                    registerData.confirmPassword && registerData.password !== registerData.confirmPassword
                      ? 'border-red-300 bg-red-50'
                      : 'border-gray-200'
                  }`}
                  placeholder="Repeat your password"
                  required
                />
                {registerData.confirmPassword && registerData.password !== registerData.confirmPassword && (
                  <p className="text-xs text-red-500 mt-1">Passwords do not match</p>
                )}
              </div>
              <button
                type="submit"
                disabled={
                  loading ||
                  (!!registerData.confirmPassword && registerData.password !== registerData.confirmPassword) ||
                  !isAllowedUniversityEmail(registerData.email) ||
                  !registerData.university.trim() ||
                  !isValidWhatsAppNumber(registerData.whatsappNumber)
                }
                className="w-full bg-[#0EA5E9] text-white py-2.5 rounded-xl font-semibold hover:bg-[#0284C7] transition-colors flex items-center justify-center gap-2 disabled:opacity-60 mt-2"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                {loading ? 'Creating Account...' : 'Create Account'}
              </button>
              <p className="text-center text-sm text-gray-500 pt-2">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className="text-[#0EA5E9] font-medium hover:underline"
                >
                  Sign in
                </button>
              </p>
            </form>
          )}
        </div>
      </div>

      {forgotOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 p-4">
              <h3 className="text-lg font-semibold text-[#111827]">Forgot Password</h3>
              <button
                type="button"
                onClick={() => {
                  setForgotOpen(false);
                  setOtpVerified(false);
                }}
                aria-label="Close forgot password dialog"
                title="Close"
                className="rounded-md p-1 text-gray-500 hover:bg-gray-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleResetPassword} className="space-y-3 p-4">
              <label className="block text-sm">
                <span className="text-[#374151]">Email Address</span>
                <input
                  type="email"
                  value={forgotData.email}
                  onChange={(e) => setForgotData((p) => ({ ...p, email: e.target.value }))}
                  placeholder="you@university.edu"
                  className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#0EA5E9]"
                  required
                />
              </label>
              {maskedPhone ? (
                <p className="text-xs text-emerald-700">
                  OTP sent to registered WhatsApp: {maskedPhone}
                </p>
              ) : null}
              <div className="flex gap-2">
                <input
                  value={forgotData.otp}
                  onChange={(e) => setForgotData((p) => ({ ...p, otp: e.target.value }))}
                  placeholder="Enter OTP"
                  className="flex-1 rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#0EA5E9]"
                />
                <button
                  type="button"
                  onClick={handleSendOtp}
                  disabled={otpLoading}
                  className="rounded-xl bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  Send OTP
                </button>
                <button
                  type="button"
                  onClick={handleVerifyOtp}
                  disabled={otpLoading}
                  className="rounded-xl bg-emerald-600 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
                >
                  Verify
                </button>
              </div>
              {otpVerified && (
                <>
                  <label className="block text-sm">
                    <span className="text-[#374151]">New Password</span>
                    <input
                      type="password"
                      value={forgotData.newPassword}
                      onChange={(e) => setForgotData((p) => ({ ...p, newPassword: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#0EA5E9]"
                      required
                    />
                  </label>
                  <label className="block text-sm">
                    <span className="text-[#374151]">Confirm Password</span>
                    <input
                      type="password"
                      value={forgotData.confirmPassword}
                      onChange={(e) => setForgotData((p) => ({ ...p, confirmPassword: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#0EA5E9]"
                      required
                    />
                  </label>
                  <button
                    type="submit"
                    disabled={otpLoading}
                    className="w-full rounded-xl bg-[#0EA5E9] py-2.5 text-sm font-semibold text-white hover:bg-[#0284C7] disabled:opacity-60"
                  >
                    {otpLoading ? 'Updating...' : 'Update Password'}
                  </button>
                </>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
