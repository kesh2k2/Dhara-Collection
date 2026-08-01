'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabaseClient';
import AdminPanel from '../../components/AdminPanel';

export default function AdminPage() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const checkAdmin = async () => {
      const { data: { session } } = await supabase.auth.getSession();

      // 1. ලොග් වී නැත්නම් Login එකට යවන්න
      if (!session) {
        router.push('/login');
        return;
      }

      // 2. Email ලැයිස්තුව හරහා Admin Check
      const adminEmails = [
        'akeshdulanjana@gmail.com',
        'empdiro99@gmail.com',
        'manager@dharacollection.com'
      ];

      const userEmail = session.user.email;

      if (userEmail && adminEmails.includes(userEmail)) {
        setIsAdmin(true);
      } else {
        router.push('/');
      }
      setLoading(false);
    };

    checkAdmin();
  }, [router]);

  if (loading) return <div className="min-h-screen flex items-center justify-center text-zinc-500">Checking permissions...</div>;

  return isAdmin ? <AdminPanel /> : null;
}