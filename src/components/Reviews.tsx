'use client';

import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { Star, Send } from 'lucide-react';

export default function Reviews() {
  const [reviews, setReviews] = useState<any[]>([]);
  const [name, setName] = useState('');
  const [role, setRole] = useState('Customer');
  const [comment, setComment] = useState('');
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    const { data } = await supabase.from('reviews').select('*').order('created_at', { ascending: false });
    if (data) setReviews(data);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !comment || rating === 0) {
      setErrorMsg('Please fill all fields and select a rating');
      return;
    }

    await supabase.from('reviews').insert([{ name, role, comment, rating }]);
    setName('');
    setRole('Customer');
    setComment('');
    setRating(0);
    setErrorMsg('');
    fetchReviews();
  };

  return (
    <section id="reviews" className="py-16 px-4 md:px-8 bg-[#FDFBF7] border-t border-zinc-200">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl font-serif text-center mb-12">What Our Clients Say</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Form */}
          <div className="md:col-span-4 bg-white p-6 rounded-2xl shadow-sm border border-zinc-100">
            <h3 className="font-serif text-lg mb-4">Write a Review</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your Name" className="w-full border p-2 rounded-lg outline-none focus:border-[#C5A358]" required />
              <input value={role} onChange={(e) => setRole(e.target.value)} placeholder="Role (e.g. Bridal)" className="w-full border p-2 rounded-lg outline-none focus:border-[#C5A358]" />
              
              {/* Star Rating */}
              <div className="flex gap-1">
                {[1,2,3,4,5].map(s => (
                  <button key={s} type="button" onClick={() => setRating(s)} onMouseEnter={() => setHoverRating(s)} onMouseLeave={() => setHoverRating(0)}>
                    <Star size={20} className={`${s <= (hoverRating || rating) ? 'fill-[#C5A358] text-[#C5A358]' : 'text-zinc-300'} transition-colors`} />
                  </button>
                ))}
              </div>
              {errorMsg && <p className="text-xs text-red-500">{errorMsg}</p>}

              <textarea value={comment} onChange={(e) => setComment(e.target.value)} className="w-full border p-2 rounded-lg outline-none focus:border-[#C5A358]" rows={3} placeholder="Your review" required />
              <button type="submit" className="w-full bg-zinc-900 text-white py-2 rounded-lg flex justify-center gap-2 hover:bg-zinc-800 transition-colors"><Send size={16} /> Submit</button>
            </form>
          </div>

          {/* Display Reviews */}
          <div className="md:col-span-8 max-h-[500px] overflow-y-auto pr-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {reviews.map(r => (
                <div key={r.id} className="bg-white p-4 rounded-2xl border border-zinc-100 hover:shadow-sm transition-shadow">
                  <div className="flex gap-1 mb-2">
                    {[...Array(5)].map((_, i) => <Star key={i} size={14} className={i < r.rating ? 'fill-[#C5A358] text-[#C5A358]' : 'text-zinc-200'} />)}
                  </div>
                  <p className="text-sm text-zinc-600 italic line-clamp-3">"{r.comment}"</p>
                  <div className="mt-3 pt-2 border-t border-zinc-50 flex justify-between items-center">
                    <div>
                      <p className="font-medium text-sm text-zinc-900">{r.name}</p>
                      <p className="text-[10px] text-[#C5A358] uppercase tracking-wider">{r.role}</p>
                    </div>
                    <span className="text-[10px] text-zinc-400">{new Date(r.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}