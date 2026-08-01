'use client';

import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';

export default function AdminTestPage() {
  const [role, setRole] = useState('Checking...');

  useEffect(() => {
    const checkRole = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        setRole('❌ Not Logged In. Please login.');
        return;
      }

      const { data: profile, error } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', session.user.id)
        .maybeSingle();

      console.log("🟢 Database Profile Result:", profile);
      
      if (error) {
        setRole('❌ Error: ' + error.message);
        return;
      }

      setRole(profile?.role === 'admin' ? '✅ YES! You are ADMIN' : `❌ Role is: ${profile?.role || 'null'}`);
    };

    checkRole();
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FDFBF7] text-2xl font-serif">
      <div className="text-center p-10 bg-white rounded-2xl shadow-lg border border-zinc-100">
        <h1 className="text-3xl mb-4">Admin Role Check</h1>
        <p>Your current role is:</p>
        <p className="mt-4 font-bold text-[#C5A358] text-4xl">{role}</p>
      </div>
    </div>
  );
}