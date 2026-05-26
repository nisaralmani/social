'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Sparkles, Loader2, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { ToastContainer, ToastMessage } from '../../components/ui/Toast';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const { login, user, loading } = useAuth();
  const router = useRouter();

  React.useEffect(() => {
    if (!loading && user) {
      router.replace('/dashboard');
    }
  }, [user, loading, router]);

  const showToast = (message: string, type: 'success' | 'info' | 'error') => {
    const id = Math.random().toString();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center">
        <Loader2 className="h-8 w-8 text-zinc-950 animate-spin" />
        <p className="text-xs text-zinc-400 mt-3 font-medium">Initializing workspace...</p>
      </div>
    );
  }

  if (user) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center">
        <Loader2 className="h-6 w-6 text-zinc-400 animate-spin" />
        <p className="text-xs text-zinc-400 mt-3 font-medium">Redirecting to dashboard...</p>
      </div>
    );
  }


  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      return showToast('Please enter both email and password.', 'error');
    }

    setIsLoading(true);
    const result = await login(email, password);
    
    if (result.success) {
      showToast('Successfully signed in!', 'success');
      setTimeout(() => {
        router.push('/dashboard');
      }, 1000);
    } else {
      setIsLoading(false);
      showToast(result.error || 'Authentication failed. Please verify credentials.', 'error');
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 relative overflow-hidden font-sans">
      
      {/* Premium Minimal Background Lights */}
      <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-zinc-50/60 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] rounded-full bg-zinc-50/60 blur-[120px] pointer-events-none" />

      <ToastContainer toasts={toasts} onRemove={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))} />

      {/* Header Logo */}
      <div className="flex items-center gap-3 mb-8">
        <div className="p-2 bg-zinc-950 rounded-lg text-white">
          <Sparkles className="h-5 w-5" />
        </div>
        <div className="text-left">
          <h1 className="text-base font-bold tracking-tight text-zinc-900 leading-none">
            AuraSocial
          </h1>
          <p className="text-[9px] tracking-wider text-zinc-400 uppercase font-semibold leading-none mt-1">Content Engine</p>
        </div>
      </div>

      <Card className="max-w-md w-full p-8 border-zinc-200 bg-white shadow-sm rounded-xl">
        <div className="text-left mb-6">
          <h2 className="text-xl font-bold text-zinc-900 tracking-tight">Sign In to Your Workspace</h2>
          <p className="text-xs text-zinc-500 mt-1 font-light">Enter email credentials to open your automated dashboard.</p>
        </div>

        <form onSubmit={handleLoginSubmit} className="flex flex-col gap-4.5 text-left">
          <Input
            label="Email Address"
            type="email"
            placeholder="name@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <Button type="submit" loading={isLoading} className="w-full mt-2.5 bg-zinc-950 hover:bg-zinc-900 text-white font-semibold">
            <span>Sign In</span>
            {!isLoading && <ArrowRight className="h-4 w-4 ml-2" />}
          </Button>

          <p className="text-xs text-zinc-500 text-center mt-3 font-light">
            Don't have an account?{' '}
            <Link href="/signup" className="text-zinc-800 hover:text-zinc-950 font-semibold underline underline-offset-4 transition-colors">
              Sign Up
            </Link>
          </p>
        </form>
      </Card>
      
    </div>
  );
}
