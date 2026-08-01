'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabaseClient';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const router = useRouter();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    try {
      if (isSignUp) {
        // Sign Up Logic
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName, mobile_number: mobile }
          }
        });
        if (error) throw error;
        alert('Account created! Please check your email to verify.');
        setIsSignUp(false);
      } else {
        // Sign In Logic
        const { data: authData, error: authError } = await supabase.auth.signInWithPassword({ email, password });
        if (authError) throw authError;

        // Check Admin Role
        if (authData.user) {
          const { data: profile } = await supabase
            .from('profiles').select('role').eq('id', authData.user.id).single();
          
          if (profile?.role === 'admin') router.push('/admin');
          else router.push('/');
          router.refresh();
        }
      }
    } catch (error: any) {
      setErrorMsg(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-24 flex items-center justify-center bg-[#FDFBF7] px-4">
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-zinc-100 max-w-md w-full">
        <h2 className="text-2xl font-serif text-center mb-6">{isSignUp ? 'Create Account' : 'Welcome Back'}</h2>
        {errorMsg && <div className="bg-red-50 text-red-500 text-xs p-2 rounded mb-4">{errorMsg}</div>}
        
        <form onSubmit={handleAuth} className="space-y-4">
          {isSignUp && (
            <>
              <input type="text" placeholder="Full Name" value={fullName} onChange={(e) => setFullName(e.target.value)} required className="w-full border p-3 rounded-lg" />
              <input type="tel" placeholder="Mobile Number" value={mobile} onChange={(e) => setMobile(e.target.value)} required className="w-full border p-3 rounded-lg" />
            </>
          )}
          <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full border p-3 rounded-lg" />
          <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full border p-3 rounded-lg" />
          <button type="submit" disabled={loading} className="w-full bg-zinc-900 text-white py-3 rounded-lg font-medium hover:bg-[#C5A358] transition">
            {loading ? 'Processing...' : isSignUp ? 'Sign Up' : 'Sign In'}
          </button>
        </form>

        <p className="text-center text-sm mt-4">
          {isSignUp ? 'Already have an account?' : "Don't have an account?"}
          <button onClick={() => setIsSignUp(!isSignUp)} className="text-[#C5A358] ml-1 font-semibold hover:underline">
            {isSignUp ? 'Sign In' : 'Sign Up'}
          </button>
        </p>
      </div>
    </div>
  );
}