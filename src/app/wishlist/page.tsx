'use client';

import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Trash2, Heart } from 'lucide-react';

export default function WishlistPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    fetchWishlist();
  }, []);

  const fetchWishlist = async () => {
    setLoading(true);
    const { data: { session } } = await supabase.auth.getSession();
    
    // Login වී නැත්නම් Login පිටුවට යවන්න
    if (!session) {
      alert("Please log in to view your wishlist.");
      router.push('/login');
      return;
    }

    const { data, error } = await supabase
      .from('wishlist')
      .select('id, product_id, products(*)') // products table එකත් එක්ක join කිරීම
      .eq('user_id', session.user.id);
    
    if (error) console.error(error);
    setItems(data || []);
    setLoading(false);
  };

  const removeItem = async (wishlistId: number) => {
    await supabase.from('wishlist').delete().eq('id', wishlistId);
    fetchWishlist(); // නැවත ලිස්ට් එක update කරන්න
  };

  if (loading) return <div className="min-h-screen pt-24 flex justify-center">Loading wishlist...</div>;

  return (
    <div className="min-h-screen pt-24 px-4 md:px-8 bg-[#FDFBF7]">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-serif text-zinc-900 mb-8 flex items-center gap-3">
          <Heart className="text-[#C5A358]" /> My Wishlist
        </h1>
        
        {items.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-zinc-100 shadow-sm">
            <p className="text-zinc-500 mb-4">Your wishlist is empty.</p>
            <Link href="/#collections" className="text-[#C5A358] underline">Browse Collections</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {items.map((item) => (
              <div key={item.id} className="bg-white p-4 rounded-2xl shadow-sm border border-zinc-100 relative group hover:shadow-md transition-all">
                <img 
                  src={item.products.images?.[0] || '/placeholder.jpg'} 
                  alt={item.products.name} 
                  className="w-full h-48 object-cover rounded-lg mb-3" 
                />
                <h3 className="font-serif text-zinc-800 truncate">{item.products.name}</h3>
                <p className="text-xs text-zinc-400 uppercase tracking-wider">{item.products.category}</p>
                <div className="mt-2 flex justify-between items-center">
                  <span className="text-sm font-semibold text-zinc-900">
                    LKR {item.products.rent_price_per_day > 0 ? item.products.rent_price_per_day : item.products.purchase_price}/day
                  </span>
                  <button 
                    onClick={() => removeItem(item.id)} 
                    className="p-2 bg-red-50 text-red-500 hover:bg-red-100 rounded-full transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}