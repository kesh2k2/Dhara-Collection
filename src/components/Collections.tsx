'use client';

import { useState, useEffect, useRef } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useRouter } from 'next/navigation';
import { 
  Heart, X, ChevronLeft, ChevronRight, Maximize, 
  CheckCircle, MessageCircle, Phone, ShoppingBag 
} from 'lucide-react';

interface Product {
  id: number;
  name: string;
  category: string;
  description: string;
  purchase_price: number;
  rent_price_per_day: number;
  is_available_for_rent: boolean;
  is_available_for_purchase: boolean;
  stock_count: number;
  images: string[];
}

export default function Collections() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>(['All']);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [user, setUser] = useState<any>(null);
  
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const [orderType, setOrderType] = useState<'rent' | 'purchase' | null>(null);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [totalPrice, setTotalPrice] = useState(0);
  const router = useRouter();

  const [showOrderOptions, setShowOrderOptions] = useState(false);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);

  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);
  const minSwipeDistance = 50;

  const handleTouchStart = (e: React.TouchEvent) => { touchStartX.current = e.changedTouches[0].screenX; };
  const handleTouchMove = (e: React.TouchEvent) => { touchEndX.current = e.changedTouches[0].screenX; };
  const handleTouchEnd = () => {
    if (!touchStartX.current || !touchEndX.current) return;
    const distance = touchStartX.current - touchEndX.current;
    if (Math.abs(distance) > minSwipeDistance) {
      if (distance > 0) {
        if (selectedProduct) {
          setActiveImageIndex((prev) => (prev + 1) % selectedProduct.images.length);
          if (lightboxOpen) setLightboxIndex((prev) => (prev + 1) % selectedProduct.images.length);
        }
      } else {
        if (selectedProduct) {
          setActiveImageIndex((prev) => (prev - 1 + selectedProduct.images.length) % selectedProduct.images.length);
          if (lightboxOpen) setLightboxIndex((prev) => (prev - 1 + selectedProduct.images.length) % selectedProduct.images.length);
        }
      }
    }
    touchStartX.current = null; touchEndX.current = null;
  };

  useEffect(() => { fetchData(); fetchUser(); }, []);
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => { if (e.key === 'Escape' && lightboxOpen) closeLightbox(); };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [lightboxOpen]);

  const fetchUser = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    setUser(session?.user || null);
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data: pData, error: pError } = await supabase.from('products').select('*').order('id', { ascending: false });
      if (pError) throw pError;
      setProducts(pData || []);
      const { data: cData, error: cError } = await supabase.from('categories').select('name');
      if (cError) throw cError;
      const catNames = cData?.map(c => c.name) || [];
      setCategories(['All', ...catNames]);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const filteredProducts = products.filter(product => {
    const matchesCategory = activeCategory === 'All' || product.category === activeCategory;
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  useEffect(() => {
    if (selectedProduct && orderType) {
      if (orderType === 'rent' && fromDate && toDate) {
        const start = new Date(fromDate);
        const end = new Date(toDate);
        const diffDays = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
        setTotalPrice(diffDays > 0 ? diffDays * selectedProduct.rent_price_per_day : 0);
      } else if (orderType === 'purchase') {
        setTotalPrice(selectedProduct.purchase_price);
      }
    }
  }, [fromDate, toDate, orderType, selectedProduct]);

  const openModal = (product: Product) => {
    setSelectedProduct(product);
    setActiveImageIndex(0);
    setOrderType(product.is_available_for_rent ? 'rent' : 'purchase');
    setShowOrderOptions(false);
    setShowLoginPrompt(false);
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    setSelectedProduct(null);
    setActiveImageIndex(0);
    setFromDate(''); setToDate('');
    setOrderType(null); setTotalPrice(0);
    setShowOrderOptions(false);
    setShowLoginPrompt(false);
    document.body.style.overflow = 'unset';
    if (lightboxOpen) setLightboxOpen(false);
  };

  const prevImage = () => {
    if (!selectedProduct || selectedProduct.images.length === 0) return;
    setActiveImageIndex((prev) => (prev - 1 + selectedProduct.images.length) % selectedProduct.images.length);
  };
  const nextImage = () => {
    if (!selectedProduct || selectedProduct.images.length === 0) return;
    setActiveImageIndex((prev) => (prev + 1) % selectedProduct.images.length);
  };

  const openLightbox = (index: number) => { setLightboxIndex(index); setLightboxOpen(true); };
  const closeLightbox = () => { setLightboxOpen(false); };

  const handleAddToWishlist = async (productId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) { alert("Please log in"); router.push('/login'); return; }
    const { error } = await supabase.from('wishlist').insert({ user_id: user.id, product_id: productId });
    if (!error) alert("Added to wishlist!");
    else alert("Already in wishlist!");
  };

  // ===== ORDER CONFIRMATION ACTIONS =====

  const handleConfirmClicked = () => {
    if (!user) {
      setShowLoginPrompt(true);
      return;
    }

    if (!selectedProduct || !orderType || totalPrice === 0) { alert("Fill all details"); return; }
    if (orderType === 'rent' && (!fromDate || !toDate)) { alert("Select dates"); return; }
    setShowOrderOptions(true);
  };

  // Option 1: System Order (No WhatsApp)
  const handleFinalConfirm = async () => {
    if (!selectedProduct) return;

    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randStr = Math.random().toString(36).substring(2, 6).toUpperCase();
    const orderId = `ORD-${dateStr}-${randStr}`;

    try {
      const { error: orderError } = await supabase.from('orders').insert({
        order_id: orderId,
        user_id: user.id,
        product_id: selectedProduct.id,
        customer_name: user.user_metadata?.full_name || 'Guest',
        customer_mobile: user.user_metadata?.mobile_number || '',
        order_type: orderType,
        from_date: fromDate || null,
        to_date: toDate || null,
        total_price: totalPrice,
        status: 'pending',
        order_source: 'system'
      });
      if (orderError) throw new Error(orderError.message);

      await supabase.from('admin_notifications').insert({
        message: `New Order from ${user.user_metadata?.full_name || user.email}`,
        order_id: orderId
      });
      await supabase.from('order_logs').insert({
        order_id: orderId,
        action: 'created',
        performed_by: user.user_metadata?.full_name || user.email
      });

      // ✅ User confirmation notification (Browser Push)
      if ("Notification" in window && Notification.permission === "granted") {
        new Notification("✅ Order Placed", {
          body: `Your Order ID: ${orderId} is pending. Admin will confirm shortly.`,
          icon: "/favicon.ico"
        });
      }

      closeModal();
      fetchData();
      alert(`Order ID: ${orderId} placed successfully! Admin will confirm shortly.`);

    } catch (error: any) {
      alert("Error placing order: " + error.message);
    }
  };

  // Option 2: More Info (WhatsApp)
  const handleMoreInfo = async () => {
    if (!selectedProduct) return;

    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randStr = Math.random().toString(36).substring(2, 6).toUpperCase();
    const orderId = `ORD-${dateStr}-${randStr}`;

    try {
      const { error: orderError } = await supabase.from('orders').insert({
        order_id: orderId,
        user_id: user.id,
        product_id: selectedProduct.id,
        customer_name: user.user_metadata?.full_name || 'Guest',
        customer_mobile: user.user_metadata?.mobile_number || '',
        order_type: orderType,
        from_date: fromDate || null,
        to_date: toDate || null,
        total_price: totalPrice,
        status: 'pending',
        order_source: 'whatsapp'
      });
      if (orderError) throw new Error(orderError.message);

      await supabase.from('admin_notifications').insert({
        message: `More Info Request from ${user.user_metadata?.full_name || user.email}`,
        order_id: orderId
      });
      await supabase.from('order_logs').insert({
        order_id: orderId,
        action: 'created',
        performed_by: user.user_metadata?.full_name || user.email
      });

      // ✅ User confirmation notification (Browser Push)
      if ("Notification" in window && Notification.permission === "granted") {
        new Notification("📞 More Info Request Sent", {
          body: `Your Order ID: ${orderId}. We'll reply on WhatsApp.`,
          icon: "/favicon.ico"
        });
      }

      const adminPhone = "94719780880"; 
      const waMessage = `Hi Dhāra, I just placed Order ID: ${orderId} for "${selectedProduct.name}". I would like some more information about this product. Thanks!`;

      window.open(`https://wa.me/${adminPhone}?text=${encodeURIComponent(waMessage)}`, '_blank');

      closeModal();
      fetchData();
      alert(`Order ID: ${orderId} created. We will reply to your WhatsApp shortly!`);

    } catch (error: any) {
      alert("Error placing order: " + error.message);
    }
  };

  // Request permission for notifications on first interaction
  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  return (
    <section id="collections" className="py-20 px-4 sm:px-6 lg:px-16 bg-[#FDFBF7] relative overflow-hidden">
      <div className="container mx-auto max-w-7xl">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-6xl font-light text-zinc-900 font-serif">Our <span className="text-[#C5A358] italic font-serif">Catalog</span></h2>
        </div>

        <div className="max-w-5xl mx-auto mb-12 flex flex-col md:flex-row gap-4 items-center justify-between bg-white/50 p-4 rounded-2xl border border-zinc-200">
          <div className="flex flex-wrap gap-2 justify-center">
            {categories.map(cat => (
              <button 
                key={cat}
                onClick={() => { setActiveCategory(cat); window.location.hash = `collections?filter=${encodeURIComponent(cat)}`; }}
                className={`px-4 py-1.5 rounded-full text-xs font-medium uppercase tracking-wider transition-all ${
                  activeCategory === cat ? 'bg-zinc-900 text-white' : 'text-zinc-500 hover:text-zinc-900 bg-white border border-zinc-200'
                }`}
              >{cat}</button>
            ))}
          </div>
          <input type="text" placeholder="Search..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full md:w-64 px-4 py-2 rounded-full bg-white border border-zinc-200 text-sm outline-none focus:border-[#C5A358]" />
        </div>

        {loading ? ( <div className="text-center py-20 text-zinc-500">Loading...</div> ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {filteredProducts.map(product => (
              <div key={product.id} onClick={() => openModal(product)} className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer border border-zinc-100">
                <div className="relative aspect-[3/4] bg-zinc-50 group-hover:bg-zinc-100 transition-colors">
                  <img src={product.images?.[0] || '/placeholder.jpg'} alt={product.name} className="w-full h-full object-cover" />
                  <div className="absolute top-3 left-3 flex gap-2 flex-wrap">
                    {product.is_available_for_rent && product.stock_count > 0 && <span className="bg-[#C5A358] text-white text-[10px] px-2 py-1 rounded-full font-semibold shadow-sm">RENT</span>}
                    {product.is_available_for_purchase && product.stock_count > 0 && <span className="bg-zinc-900 text-white text-[10px] px-2 py-1 rounded-full font-semibold shadow-sm">BUY</span>}
                    {product.stock_count === 0 && <span className="bg-red-400 text-white text-[10px] px-2 py-1 rounded-full font-semibold shadow-sm">OUT OF STOCK</span>}
                  </div>
                  <button onClick={(e) => handleAddToWishlist(product.id, e)} className="absolute top-3 right-3 p-2 bg-white/80 backdrop-blur rounded-full text-zinc-800 hover:text-[#C5A358] opacity-0 group-hover:opacity-100 transition-opacity"><Heart size={18} /></button>
                </div>
                <div className="p-4">
                  <h3 className="font-serif text-zinc-800 text-lg mb-1">{product.name}</h3>
                  <p className="text-[10px] text-[#C5A358] uppercase tracking-wider mb-2">{product.category}</p>
                  <div className="flex flex-col gap-1 mt-1 text-xs font-medium">
                    {product.is_available_for_rent && product.stock_count > 0 && (
                      <div className="flex justify-between text-zinc-600"><span>Rental</span><span className="text-[#C5A358]">LKR {product.rent_price_per_day.toLocaleString()}/day</span></div>
                    )}
                    {product.is_available_for_purchase && product.stock_count > 0 && (
                      <div className="flex justify-between text-zinc-600"><span>Purchase</span><span className="text-[#C5A358]">LKR {product.purchase_price.toLocaleString()}</span></div>
                    )}
                    <div className="text-[10px] text-zinc-400 mt-1">Stock: {product.stock_count}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ===== MODAL ===== */}
      {selectedProduct && (
        <div 
          className="fixed inset-0 z-[99999] bg-black/60 backdrop-blur-md flex items-center justify-center p-4 sm:p-6" 
          onClick={closeModal}
        >
          <div 
            className="bg-white w-full max-w-2xl rounded-2xl p-4 sm:p-6 relative max-h-[90vh] overflow-y-auto shadow-2xl mt-16 mb-4" 
            onClick={(e) => e.stopPropagation()}
          >
            <button onClick={closeModal} className="absolute top-3 right-3 p-1.5 bg-white rounded-full shadow-md hover:bg-zinc-100 transition-colors z-10"><X size={20} /></button>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              <div className="flex flex-col gap-3">
                <div className="relative w-full aspect-square bg-zinc-50 rounded-xl overflow-hidden flex items-center justify-center border border-zinc-100 cursor-pointer group/image" onClick={() => openLightbox(activeImageIndex)}>
                  <img src={selectedProduct.images[activeImageIndex] || '/placeholder.jpg'} alt={selectedProduct.name} className="w-full h-full object-contain transition-all duration-300 p-4" />
                  <div className="absolute bottom-3 right-3 p-2 bg-white/80 rounded-full shadow-sm opacity-0 group-hover/image:opacity-100 transition-opacity"><Maximize size={18} className="text-zinc-700" /></div>
                  {selectedProduct.images.length > 1 && (
                    <>
                      <button onClick={(e) => { e.stopPropagation(); prevImage(); }} className="absolute left-2 p-1.5 bg-white/80 rounded-full shadow hover:bg-white transition-colors"><ChevronLeft size={20} /></button>
                      <button onClick={(e) => { e.stopPropagation(); nextImage(); }} className="absolute right-2 p-1.5 bg-white/80 rounded-full shadow hover:bg-white transition-colors"><ChevronRight size={20} /></button>
                    </>
                  )}
                </div>
                {selectedProduct.images.length > 1 && (
                  <div className="flex gap-2 overflow-x-auto pb-2">
                    {selectedProduct.images.map((img, idx) => (
                      <button key={idx} onClick={() => setActiveImageIndex(idx)} className={`flex-shrink-0 w-14 h-14 rounded-lg overflow-hidden border-2 transition-all ${activeImageIndex === idx ? 'border-[#C5A358] shadow-sm' : 'border-transparent opacity-70 hover:opacity-100'}`}>
                        <img src={img} className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-col justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-serif text-zinc-900 mb-1">{selectedProduct.name}</h2>
                  <p className="text-[#C5A358] text-xs uppercase tracking-wider mb-3">{selectedProduct.category}</p>
                  <p className="text-sm text-zinc-600 mb-4 leading-relaxed">{selectedProduct.description}</p>
                  <div className="space-y-2 mb-4">
                    {selectedProduct.is_available_for_rent && selectedProduct.stock_count > 0 && (
                      <div className="flex justify-between text-sm border-b border-zinc-100 pb-1"><span className="text-zinc-500">Rental Price</span><span className="font-semibold text-[#C5A358]">LKR {selectedProduct.rent_price_per_day.toLocaleString()} / day</span></div>
                    )}
                    {selectedProduct.is_available_for_purchase && selectedProduct.stock_count > 0 && (
                      <div className="flex justify-between text-sm border-b border-zinc-100 pb-1"><span className="text-zinc-500">Purchase Price</span><span className="font-semibold text-[#C5A358]">LKR {selectedProduct.purchase_price.toLocaleString()}</span></div>
                    )}
                    {selectedProduct.stock_count === 0 && <div className="text-sm text-red-500 font-medium border-b border-red-100 pb-1">Currently Out of Stock</div>}
                  </div>
                  <div className="flex bg-zinc-100 p-1 rounded-lg w-fit mb-4">
                    {selectedProduct.is_available_for_rent && selectedProduct.stock_count > 0 && <button onClick={() => setOrderType('rent')} className={`px-5 py-1.5 text-xs rounded-md uppercase font-medium transition-all ${orderType === 'rent' ? 'bg-white shadow text-zinc-900' : 'text-zinc-500 hover:text-zinc-900'}`}>Rent</button>}
                    {selectedProduct.is_available_for_purchase && selectedProduct.stock_count > 0 && <button onClick={() => setOrderType('purchase')} className={`px-5 py-1.5 text-xs rounded-md uppercase font-medium transition-all ${orderType === 'purchase' ? 'bg-white shadow text-zinc-900' : 'text-zinc-500 hover:text-zinc-900'}`}>Buy</button>}
                  </div>
                  {orderType === 'rent' && selectedProduct.stock_count > 0 && (
                    <div className="flex gap-3 mb-4">
                      <div className="flex-1"><label className="block text-[9px] uppercase text-zinc-400 mb-0.5">From</label><input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} min={new Date().toISOString().split('T')[0]} className="w-full border p-1.5 rounded-md text-sm focus:border-[#C5A358] outline-none" /></div>
                      <div className="flex-1"><label className="block text-[9px] uppercase text-zinc-400 mb-0.5">To</label><input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} min={fromDate || new Date().toISOString().split('T')[0]} className="w-full border p-1.5 rounded-md text-sm focus:border-[#C5A358] outline-none" /></div>
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-zinc-100">
                  <div className="flex justify-between items-center mb-3"><span className="text-zinc-500 text-sm">Total Price</span><span className="text-xl font-bold text-[#C5A358]">LKR {totalPrice.toLocaleString()}</span></div>
                  
                  {/* Order Options UI or Login Prompt */}
                  {selectedProduct.stock_count <= 0 ? (
                    <button disabled className="w-full bg-zinc-300 text-zinc-500 py-2.5 rounded-lg font-semibold cursor-not-allowed text-sm">Out of Stock</button>
                  ) : showLoginPrompt ? (
                    // Login / Contact prompt
                    <div className="bg-[#FAF7F2] rounded-xl p-4 border border-[#EADDCA] animate-fadeIn">
                      <p className="text-xs text-center text-zinc-500 font-medium uppercase tracking-wider mb-3">Please sign in to place an order</p>
                      <div className="flex flex-col sm:flex-row gap-3">
                        <button 
                          onClick={() => router.push('/login')}
                          className="flex-1 bg-[#C5A358] hover:bg-[#b3996d] text-white py-2.5 rounded-lg font-semibold text-xs uppercase tracking-wider transition-colors shadow-sm flex items-center justify-center gap-2"
                        >
                          <CheckCircle size={16} /> Sign In
                        </button>
                        <button 
                          onClick={() => window.open('https://wa.me/94719780880', '_blank')}
                          className="flex-1 bg-zinc-900 hover:bg-zinc-800 text-white py-2.5 rounded-lg font-semibold text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-2 shadow-sm"
                        >
                          <MessageCircle size={16} /> Contact Us
                        </button>
                      </div>
                      <p className="text-[9px] text-center text-zinc-400 mt-2">Or contact us for more details</p>
                    </div>
                  ) : showOrderOptions ? (
                    <div className="bg-[#FAF7F2] rounded-xl p-4 border border-[#EADDCA] animate-fadeIn">
                      <p className="text-xs text-center text-zinc-500 font-medium uppercase tracking-wider mb-3">Choose Action</p>
                      <div className="flex flex-col sm:flex-row gap-3">
                        <button onClick={handleFinalConfirm} className="flex-1 bg-[#C5A358] hover:bg-[#b3996d] text-white py-2.5 rounded-lg font-semibold text-xs uppercase tracking-wider transition-colors shadow-sm flex items-center justify-center gap-2">
                          <CheckCircle size={16} /> Confirm Order
                        </button>
                        <button onClick={handleMoreInfo} className="flex-1 bg-zinc-900 hover:bg-zinc-800 text-white py-2.5 rounded-lg font-semibold text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-2 shadow-sm">
                          <MessageCircle size={16} /> More Info (WhatsApp)
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button 
                      disabled={totalPrice === 0 || (orderType === 'rent' && (!fromDate || !toDate))}
                      onClick={handleConfirmClicked}
                      className="w-full bg-[#C5A358] hover:bg-[#b3996d] text-white py-2.5 rounded-lg font-semibold disabled:bg-zinc-300 disabled:cursor-not-allowed transition-colors text-sm"
                    >
                      Confirm {orderType === 'rent' ? 'Rental' : 'Purchase'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Lightbox */}
      {lightboxOpen && selectedProduct && (
        <div className="fixed inset-0 z-[99999] bg-black/95 flex items-center justify-center" onClick={closeLightbox}>
          <button onClick={(e) => { e.stopPropagation(); closeLightbox(); }} className="absolute bottom-8 right-8 z-[99999] w-14 h-14 bg-red-600 hover:bg-red-700 text-white rounded-full shadow-2xl flex items-center justify-center border-2 border-white transition-all duration-200"><X size={32} strokeWidth={3} /></button>
          <div className="relative w-full h-full flex items-center justify-center" onTouchStart={handleTouchStart} onTouchMove={handleTouchMove} onTouchEnd={handleTouchEnd} onClick={(e) => e.stopPropagation()}>
            <img src={selectedProduct.images[lightboxIndex] || '/placeholder.jpg'} alt={selectedProduct.name} className="max-w-full max-h-full object-contain p-4 select-none" />
            {selectedProduct.images.length > 1 && (
              <>
                <button onClick={(e) => { e.stopPropagation(); setLightboxIndex((prev) => (prev - 1 + selectedProduct.images.length) % selectedProduct.images.length); }} className="absolute left-4 p-2 bg-white/20 rounded-full text-white hover:bg-white/40"><ChevronLeft size={28} /></button>
                <button onClick={(e) => { e.stopPropagation(); setLightboxIndex((prev) => (prev + 1) % selectedProduct.images.length); }} className="absolute right-4 p-2 bg-white/20 rounded-full text-white hover:bg-white/40"><ChevronRight size={28} /></button>
              </>
            )}
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-black/50 text-white text-sm px-4 py-2 rounded-full">{lightboxIndex + 1} / {selectedProduct.images.length}</div>
          </div>
        </div>
      )}
    </section>
  );
}