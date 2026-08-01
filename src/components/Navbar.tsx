'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation'; // ✅ usePathname එකතු කරන ලදී
import { supabase } from '../lib/supabaseClient';
import { 
  Menu, X, User, Heart,
  Home, Layers, BookOpen, Mail, LogOut, LayoutDashboard, Info, HelpCircle, FileText
} from 'lucide-react';

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [wishlistCount, setWishlistCount] = useState(0);
  const router = useRouter();
  const pathname = usePathname(); // ✅ වත්මන් පිටුව ලබා ගැනීමට

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);

    const fetchUserAndWishlist = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setUser(session?.user || null);
      
      if (session?.user) {
        const adminEmails = [
          'akeshdulanjana@gmail.com',
          'empdiro99@gmail.com', 
          'manager@dharacollection.com'
        ];
        const userEmail = session.user.email;
        
        if (userEmail && adminEmails.includes(userEmail)) {
          setIsAdmin(true);
        } else {
          setIsAdmin(false);
        }

        fetchWishlistCount(session.user.id);
      } else {
        setIsAdmin(false);
        setWishlistCount(0);
      }
    };

    fetchUserAndWishlist();

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
      if (session?.user) {
        const adminEmails = [
          'akeshdulanjana@gmail.com',
          'empdiro99@gmail.com',
          'manager@dharacollection.com'
        ];
        const userEmail = session.user.email;
        if (userEmail && adminEmails.includes(userEmail)) {
          setIsAdmin(true);
        } else {
          setIsAdmin(false);
        }
        fetchWishlistCount(session.user.id);
      } else {
        setIsAdmin(false);
        setWishlistCount(0);
      }
    });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      authListener.subscription.unsubscribe();
    };
  }, []);

  const fetchWishlistCount = async (userId: string) => {
    const { count } = await supabase
      .from('wishlist')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId);
    setWishlistCount(count || 0);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setIsAdmin(false);
    setWishlistCount(0);
    setIsProfileOpen(false);
    setIsMobileMenuOpen(false);
    router.push('/');
    router.refresh();
  };

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!user) {
      alert("Please log in to view your wishlist and enjoy more features!");
      router.push('/login');
    } else {
      router.push('/wishlist');
    }
  };

  const handleDropdownClick = (category: string) => {
    setIsMobileMenuOpen(false);
    setIsProfileOpen(false);
    window.location.hash = `collections?filter=${encodeURIComponent(category)}`;
    const element = document.getElementById('collections');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // ✅ Link එක Active දැයි පරීක්ෂා කිරීමට helper function එකක්
  const isActive = (path: string) => {
    if (path === '/') return pathname === '/';
    return pathname.startsWith(path);
  };

  return (
    <>
      <nav className={`fixed top-0 left-0 w-full z-[9999] transition-all duration-400 border-b backdrop-blur-[15px] ${
        isScrolled 
          ? 'py-3 px-4 md:px-[5%] bg-[#FDFBF7]/95 border-[#c5a358]/10 shadow-[0_5px_20px_rgba(0,0,0,0.03)]' 
          : 'py-5 px-4 md:px-[5%] bg-[#FDFBF7]/90 border-[#c5a358]/5'
      }`}>
        <div className="max-w-[1400px] mx-auto flex justify-between items-center relative">
          
          {/* Logo & Mobile Menu */}
          <div className="flex items-center gap-2 sm:gap-5 flex-shrink-0">
            <button className="lg:hidden bg-transparent border-none cursor-pointer p-0 text-zinc-900" onClick={() => setIsMobileMenuOpen(true)}>
              <Menu size={24} strokeWidth={1.5} />
            </button>
            <div className="font-serif text-lg sm:text-2xl font-bold tracking-[0.5px] sm:tracking-[2px]">
              <Link href="/" className="!no-underline text-zinc-900">
                Dhara<span className="text-[#C5A358] font-light">Collection</span>
              </Link>
            </div>
          </div>

          {/* Desktop Nav Links (Active State සහිතව) */}
          <ul className="hidden lg:flex list-none gap-[30px] m-0 p-0">
            <li>
              <Link href="/" className={`!no-underline font-semibold text-[0.85rem] tracking-[1px] flex items-center gap-2.5 transition-colors duration-300 ${isActive('/') ? 'text-[#C5A358]' : 'text-zinc-900 hover:text-[#C5A358]'}`}>
                <Home size={18} strokeWidth={1.5} /> <span>HOME</span>
              </Link>
            </li>
            <li className="relative group">
              <button onClick={() => handleDropdownClick('All')} className="bg-transparent border-none cursor-pointer text-zinc-900 font-semibold text-[0.85rem] tracking-[1px] flex items-center gap-2.5 transition-colors duration-300 hover:text-[#C5A358] p-0">
                <Layers size={18} strokeWidth={1.5} /> <span>COLLECTIONS</span>
              </button>
            </li>
            {/* ✅ New Links Added */}
            <li>
              <Link href="#about" className="!no-underline text-zinc-900 font-semibold text-[0.85rem] tracking-[1px] flex items-center gap-2.5 transition-colors duration-300 hover:text-[#C5A358]">
                <BookOpen size={18} strokeWidth={1.5} /> <span>ABOUT</span>
              </Link>
            </li>
            <li>
              <Link href="/terms" className={`!no-underline font-semibold text-[0.85rem] tracking-[1px] flex items-center gap-2.5 transition-colors duration-300 ${isActive('/terms') ? 'text-[#C5A358]' : 'text-zinc-900 hover:text-[#C5A358]'}`}>
                <FileText size={18} strokeWidth={1.5} /> <span>TERMS</span>
              </Link>
            </li>
            <li>
              <Link href="/faq" className={`!no-underline font-semibold text-[0.85rem] tracking-[1px] flex items-center gap-2.5 transition-colors duration-300 ${isActive('/faq') ? 'text-[#C5A358]' : 'text-zinc-900 hover:text-[#C5A358]'}`}>
                <HelpCircle size={18} strokeWidth={1.5} /> <span>FAQ</span>
              </Link>
            </li>
            <li>
              <Link href="#reviews" className="!no-underline text-zinc-900 font-semibold text-[0.85rem] tracking-[1px] flex items-center gap-2.5 transition-colors duration-300 hover:text-[#C5A358]">
                <BookOpen size={18} strokeWidth={1.5} /> <span>REVIEWS</span>
              </Link>
            </li>
            <li>
              <Link href="#contact" className="!no-underline text-zinc-900 font-semibold text-[0.85rem] tracking-[1px] flex items-center gap-2.5 transition-colors duration-300 hover:text-[#C5A358]">
                <Mail size={18} strokeWidth={1.5} /> <span>CONTACT</span>
              </Link>
            </li>
          </ul>

          {/* Right Section: Wishlist & Auth (Cart ඉවත් කරන ලදී) */}
          <div className="flex items-center gap-3 sm:gap-[22px] flex-shrink-0">
            <button onClick={handleWishlistClick} className="bg-transparent border-none cursor-pointer text-zinc-900 hover:text-[#C5A358] transition-colors p-0 outline-none relative">
              <Heart size={20} className="sm:w-[22px]" strokeWidth={1.5} />
              {wishlistCount > 0 && <span className="absolute -top-1.5 -right-1.5 bg-[#C5A358] text-white text-[10px] w-4 h-4 sm:w-5 sm:h-5 rounded-full flex items-center justify-center border-2 border-white">{wishlistCount}</span>}
            </button>
            
            <div className="relative">
              {user ? (
                <button onClick={() => setIsProfileOpen(!isProfileOpen)} className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#C5A358] text-white flex items-center justify-center text-xs font-semibold uppercase tracking-wider border border-white shadow-sm outline-none">
                  {user.user_metadata?.full_name?.charAt(0) || user.email?.charAt(0)}
                </button>
              ) : (
                <Link href="/login" className="bg-transparent border-none cursor-pointer text-zinc-900 hover:text-[#C5A358] transition-colors p-0 block outline-none">
                  <User size={20} className="sm:w-[22px]" strokeWidth={1.5} />
                </Link>
              )}

              {user && isProfileOpen && (
                <div className="absolute right-0 top-full mt-3 bg-white min-w-[220px] py-3 rounded-xl shadow-[0_15px_40px_rgba(0,0,0,0.08)] border border-zinc-100 z-[10000]">
                  <div className="px-4 py-2 border-b border-zinc-100 mb-1.5">
                    <p className="text-[10px] text-zinc-400 font-light uppercase tracking-wider">Signed in as</p>
                    <p className="text-xs font-medium text-zinc-800 truncate">{user.user_metadata?.full_name || user.email}</p>
                  </div>
                  
                  {isAdmin && (
                    <Link href="/admin" className="w-full text-left px-4 py-2.5 text-xs text-zinc-800 hover:bg-zinc-50/50 flex items-center gap-2.5 transition-colors border-none bg-transparent font-medium" onClick={() => setIsProfileOpen(false)}>
                      <LayoutDashboard size={14} /> Admin Dashboard
                    </Link>
                  )}

                  <button onClick={handleLogout} className="w-full text-left px-4 py-2.5 text-xs text-rose-500 hover:bg-rose-50/50 flex items-center gap-2.5 transition-colors border-none bg-transparent cursor-pointer font-medium">
                    <LogOut size={14} /> Sign Out Account
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Sidebar (Active State සහ New Links ඇතුළත්ව) */}
      <div className={`fixed top-0 w-[280px] sm:w-[300px] h-screen bg-white z-[10000] transition-all duration-400 p-8 sm:p-10 flex flex-col justify-between ${
        isMobileMenuOpen ? 'left-0 shadow-[10px_0_50px_rgba(0,0,0,0.08)]' : '-left-[300px]'
      }`}>
        <div>
          <div className="flex justify-between items-center mb-[40px] sm:mb-[50px]">
            <div className="font-serif text-lg sm:text-xl font-bold tracking-[2px] text-zinc-900">DHARA<span className="text-[#C5A358] font-light">COLLECTION</span></div>
            <button className="bg-transparent border-none cursor-pointer text-zinc-900 p-0 outline-none" onClick={() => setIsMobileMenuOpen(false)}><X size={26} /></button>
          </div>
          <ul className="list-none p-0 m-0 flex flex-col gap-5 sm:gap-6">
            <li><Link href="/" onClick={() => setIsMobileMenuOpen(false)} className={`!no-underline text-base sm:text-lg font-bold font-serif transition-colors ${isActive('/') ? 'text-[#C5A358]' : 'text-zinc-900 hover:text-[#C5A358]'}`}>HOME</Link></li>
            <li><Link href="#collections" onClick={() => setIsMobileMenuOpen(false)} className={`!no-underline text-base sm:text-lg font-bold font-serif transition-colors ${isActive('/collections') ? 'text-[#C5A358]' : 'text-zinc-900 hover:text-[#C5A358]'}`}>COLLECTIONS</Link></li>
            <li><Link href="/about" onClick={() => setIsMobileMenuOpen(false)} className={`!no-underline text-base sm:text-lg font-bold font-serif transition-colors ${isActive('/about') ? 'text-[#C5A358]' : 'text-zinc-900 hover:text-[#C5A358]'}`}>ABOUT</Link></li>
            <li><Link href="/terms" onClick={() => setIsMobileMenuOpen(false)} className={`!no-underline text-base sm:text-lg font-bold font-serif transition-colors ${isActive('/terms') ? 'text-[#C5A358]' : 'text-zinc-900 hover:text-[#C5A358]'}`}>TERMS</Link></li>
            <li><Link href="/faq" onClick={() => setIsMobileMenuOpen(false)} className={`!no-underline text-base sm:text-lg font-bold font-serif transition-colors ${isActive('/faq') ? 'text-[#C5A358]' : 'text-zinc-900 hover:text-[#C5A358]'}`}>FAQ</Link></li>
            <li><Link href="#reviews" onClick={() => setIsMobileMenuOpen(false)} className="!no-underline text-zinc-900 text-base sm:text-lg font-bold font-serif hover:text-[#C5A358] transition-colors">REVIEWS</Link></li>
            <li><Link href="#contact" onClick={() => setIsMobileMenuOpen(false)} className="!no-underline text-zinc-900 text-base sm:text-lg font-bold font-serif hover:text-[#C5A358] transition-colors">CONTACT</Link></li>
            {isAdmin && (<li><Link href="/admin" onClick={() => setIsMobileMenuOpen(false)} className="!no-underline text-[#C5A358] text-base sm:text-lg font-bold font-serif transition-colors"><LayoutDashboard size={18} className="inline mr-2" /> ADMIN</Link></li>)}
          </ul>
        </div>
        <div className="pt-6 border-t border-zinc-100">
          {user ? (
            <div className="flex items-center justify-between">
              <div className="truncate pr-2"><p className="text-[10px] text-zinc-400 uppercase tracking-widest font-medium">Member Profile</p><p className="text-xs font-semibold text-zinc-800 truncate">{user.user_metadata?.full_name || user.email}</p></div>
              <button onClick={handleLogout} className="p-2 rounded-lg bg-rose-50 text-rose-500 hover:bg-rose-100 transition-colors border-none cursor-pointer"><LogOut size={16} /></button>
            </div>
          ) : (
            <Link href="/login" onClick={() => setIsMobileMenuOpen(false)} className="w-full py-2.5 text-center block rounded-xl border border-[#C5A358] text-[#C5A358] text-xs uppercase font-semibold tracking-wider hover:bg-[#C5A358] hover:text-white transition-all duration-300 !no-underline">Sign In</Link>
          )}
        </div>
      </div>

      {isMobileMenuOpen && (<div className="fixed inset-0 w-full h-full bg-black/30 z-[9998]" onClick={() => setIsMobileMenuOpen(false)}></div>)}
    </>
  );
}