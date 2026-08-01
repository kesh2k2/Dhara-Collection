'use client';

import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { 
  Pencil, Trash2, Plus, Upload, X, Loader2, 
  Bell, CheckCircle, History, UserCog, ShoppingBag, Globe, MessageCircle, Timer, Clock
} from 'lucide-react';

export default function AdminPanel() {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [pendingOrders, setPendingOrders] = useState<any[]>([]);
  const [confirmedRentalOrders, setConfirmedRentalOrders] = useState<any[]>([]);
  const [soldOrders, setSoldOrders] = useState<any[]>([]);
  
  const [notifications, setNotifications] = useState<any[]>([]);
  const [orderLogs, setOrderLogs] = useState<any[]>([]);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'products' | 'pending' | 'confirmed_rentals' | 'sold' | 'logs' | 'users'>('products');

  // Product CRUD States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({ 
    name: '', category: '', description: '', purchase_price: 0, rent_price_per_day: 0, 
    is_available_for_rent: true, is_available_for_purchase: true, stock_count: 1, images: [] as string[] 
  });
  const [newCategory, setNewCategory] = useState('');
  const [promoteEmail, setPromoteEmail] = useState('');

  // ============ DATA FETCHING ============
  const fetchAllData = async () => {
    setLoading(true);
    const [
      productsRes, categoriesRes, pendingRes, confirmedRentalRes, soldRes, notifRes, logsRes, usersRes
    ] = await Promise.all([
      supabase.from('products').select('*').order('id', { ascending: false }),
      supabase.from('categories').select('name'),
      supabase.from('orders').select('*, products(*)').eq('status', 'pending').order('created_at', { ascending: false }),
      supabase.from('orders').select('*, products(*)').eq('status', 'confirmed').eq('order_type', 'rent').order('confirmed_at', { ascending: false }),
      supabase.from('orders').select('*, products(*)').eq('status', 'confirmed').eq('order_type', 'purchase').order('confirmed_at', { ascending: false }),
      supabase.from('admin_notifications').select('*').eq('is_read', false).order('created_at', { ascending: false }),
      supabase.from('order_logs').select('*').order('created_at', { ascending: false }).limit(20),
      supabase.from('profiles').select('*').order('created_at', { ascending: false })
    ]);

    if (productsRes.data) setProducts(productsRes.data);
    if (categoriesRes.data) setCategories(categoriesRes.data.map(c => c.name));
    if (pendingRes.data) setPendingOrders(pendingRes.data);
    
    // ✅ 14-Day Auto-Return Logic for Rentals
    let activeRentals = confirmedRentalRes.data || [];
    const fourteenDaysAgo = new Date();
    fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);

    for (const rental of activeRentals) {
      const confirmedDate = new Date(rental.confirmed_at);
      if (confirmedDate <= fourteenDaysAgo) {
        // Auto-return older than 14 days
        await supabase.from('orders').update({ status: 'returned' }).eq('id', rental.id);
        const newStock = (rental.products?.stock_count || 0) + 1;
        await supabase.from('products').update({ stock_count: newStock }).eq('id', rental.product_id);
        await supabase.from('order_logs').insert({ order_id: rental.order_id, action: 'auto_returned_14_days', performed_by: 'System' });
      }
    }

    // Fetch again to get updated active rentals
    const { data: finalRentalData } = await supabase.from('orders').select('*, products(*)').eq('status', 'confirmed').eq('order_type', 'rent').order('confirmed_at', { ascending: false });
    setConfirmedRentalOrders(finalRentalData || []);

    if (soldRes.data) setSoldOrders(soldRes.data);
    if (notifRes.data) setNotifications(notifRes.data);
    if (logsRes.data) setOrderLogs(logsRes.data);
    if (usersRes.data) setAllUsers(usersRes.data);
    setLoading(false);
  };

  // ============ REALTIME LISTENER (with admin push notifications) ============
  useEffect(() => {
    fetchAllData();

    // Request permission for notifications
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }

    const channel = supabase.channel('admin-channel')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'admin_notifications' }, (payload) => {
        // Update in-app notification count
        setNotifications((prev) => [payload.new, ...prev]);
        // Refresh pending orders
        fetchAllData();
        // Send browser push notification to admin
        if ("Notification" in window && Notification.permission === "granted") {
          new Notification("🛒 Dhāra Collection - New Order", {
            body: payload.new.message,
            icon: "/favicon.ico",
            requireInteraction: true
          });
        }
      }).subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  // ============ PRODUCT CRUD ACTIONS ============
  const resetForm = () => setFormData({ 
    name: '', category: '', description: '', purchase_price: 0, rent_price_per_day: 0, 
    is_available_for_rent: true, is_available_for_purchase: true, stock_count: 1, images: [] 
  });

  const uploadImage = async (file: File) => {
    setUploading(true);
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
    const { data, error } = await supabase.storage.from('product-images').upload(fileName, file);
    setUploading(false);
    if (error) { alert('Upload failed: ' + error.message); return null; }
    const { data: { publicUrl } } = supabase.storage.from('product-images').getPublicUrl(fileName);
    return publicUrl;
  };

  const handleMultipleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const newUrls: string[] = [];
    for (let i = 0; i < files.length; i++) {
      const url = await uploadImage(files[i]);
      if (url) newUrls.push(url);
    }
    setFormData(prev => ({ ...prev, images: [...prev.images, ...newUrls] }));
  };

  const handleSaveProduct = async () => {
    if (!formData.name || !formData.category) return alert('Name and Category required');
    if (editingProduct) {
      await supabase.from('products').update(formData).eq('id', editingProduct.id);
    } else {
      await supabase.from('products').insert([formData]);
    }
    setIsModalOpen(false); setEditingProduct(null); resetForm(); fetchAllData();
    alert('✅ Product saved successfully!');
  };

  const handleDeleteProduct = async (id: number) => {
    if (confirm('Delete this product?')) {
      await supabase.from('products').delete().eq('id', id);
      fetchAllData();
    }
  };

  // ============ CATEGORY CRUD ACTIONS ============
  const handleAddCategory = async () => {
    if (!newCategory) return;
    await supabase.from('categories').insert([{ name: newCategory }]);
    setNewCategory(''); fetchAllData();
  };

  const handleDeleteCategory = async (catName: string) => {
    if (confirm(`Delete category "${catName}"?`)) {
      await supabase.from('categories').delete().eq('name', catName);
      fetchAllData();
    }
  };

  const handleUpdateCategory = async (oldName: string) => {
    const newName = prompt(`Enter new name for category "${oldName}":`, oldName);
    if (!newName || newName.trim() === '' || newName === oldName) return;
    if (!confirm(`Update category "${oldName}" to "${newName}"?`)) return;
    const { error } = await supabase.from('categories').update({ name: newName }).eq('name', oldName);
    if (error) {
      alert('Error updating category: ' + error.message);
    } else {
      fetchAllData();
      alert(`✅ Category updated to "${newName}"`);
    }
  };

  // ============ ADMIN ORDER ACTIONS ============
  const handleConfirmOrder = async (order: any) => {
    if (!confirm(`Confirm ${order.order_id}? Stock will reduce by 1.`)) return;
    
    await supabase.from('orders').update({ status: 'confirmed', confirmed_at: new Date() }).eq('id', order.id);
    const newStock = Math.max(0, (order.products?.stock_count || 1) - 1);
    await supabase.from('products').update({ stock_count: newStock }).eq('id', order.product_id);
    await supabase.from('order_logs').insert({ order_id: order.order_id, action: 'confirmed', performed_by: 'Admin' });
    await supabase.from('admin_notifications').update({ is_read: true }).eq('order_id', order.order_id);
    await fetchAllData();
    alert(`✅ Order ${order.order_id} confirmed! Stock updated.`);
  };

  const handleReturnConfirmed = async (order: any) => {
    if (!confirm(`Return ${order.order_id}? Stock will increase by 1.`)) return;
    await supabase.from('orders').update({ status: 'returned' }).eq('id', order.id);
    const newStock = (order.products?.stock_count || 0) + 1;
    await supabase.from('products').update({ stock_count: newStock }).eq('id', order.product_id);
    await supabase.from('order_logs').insert({ order_id: order.order_id, action: 'returned', performed_by: 'Admin' });
    await fetchAllData();
    alert(`🔄 Order ${order.order_id} returned. Stock increased.`);
  };

  // ============ ADMIN USER MANAGEMENT ============
  const handlePromoteUser = async () => {
    if (!promoteEmail) return alert('Please enter an email address.');
    const { error } = await supabase
      .from('profiles')
      .update({ role: 'admin' })
      .eq('email', promoteEmail);
    
    if (error) {
      alert('Error promoting user: ' + error.message);
    } else {
      alert(`✅ ${promoteEmail} is now an Admin!`);
      setPromoteEmail('');
      fetchAllData();
    }
  };

  return (
    <div className="p-6 bg-[#FDFBF7] min-h-screen pb-20">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-serif text-zinc-900">Admin Dashboard</h1>
        <div className="relative">
          <button className="p-3 bg-white rounded-full shadow-md border border-zinc-100 hover:shadow-lg transition-all">
            <Bell size={24} className="text-zinc-700" />
            {notifications.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] w-6 h-6 rounded-full flex items-center justify-center border-2 border-white font-bold">
                {notifications.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* TABS */}
      <div className="flex flex-wrap gap-4 mb-6 border-b border-zinc-200 pb-2 overflow-x-auto">
        <button onClick={() => setActiveTab('products')} className={`text-xs sm:text-sm font-semibold uppercase tracking-wider px-4 py-2 rounded-t-lg transition-colors whitespace-nowrap ${activeTab === 'products' ? 'text-[#C5A358] border-b-2 border-[#C5A358]' : 'text-zinc-500 hover:text-zinc-800'}`}>Products</button>
        
        <button onClick={() => setActiveTab('pending')} className={`text-xs sm:text-sm font-semibold uppercase tracking-wider px-4 py-2 rounded-t-lg transition-colors relative whitespace-nowrap ${activeTab === 'pending' ? 'text-[#C5A358] border-b-2 border-[#C5A358]' : 'text-zinc-500 hover:text-zinc-800'}`}>
          Pending Orders
          {pendingOrders.length > 0 && <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center">{pendingOrders.length}</span>}
        </button>
        
        <button onClick={() => setActiveTab('confirmed_rentals')} className={`text-xs sm:text-sm font-semibold uppercase tracking-wider px-4 py-2 rounded-t-lg transition-colors relative whitespace-nowrap ${activeTab === 'confirmed_rentals' ? 'text-[#C5A358] border-b-2 border-[#C5A358]' : 'text-zinc-500 hover:text-zinc-800'}`}>
          Confirmed Rentals
          {confirmedRentalOrders.length > 0 && <span className="absolute -top-1 -right-1 bg-blue-500 text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center">{confirmedRentalOrders.length}</span>}
        </button>
        
        <button onClick={() => setActiveTab('sold')} className={`text-xs sm:text-sm font-semibold uppercase tracking-wider px-4 py-2 rounded-t-lg transition-colors relative whitespace-nowrap ${activeTab === 'sold' ? 'text-[#C5A358] border-b-2 border-[#C5A358]' : 'text-zinc-500 hover:text-zinc-800'}`}>
          Sold
          {soldOrders.length > 0 && <span className="absolute -top-1 -right-1 bg-green-500 text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center">{soldOrders.length}</span>}
        </button>
        
        <button onClick={() => setActiveTab('logs')} className={`text-xs sm:text-sm font-semibold uppercase tracking-wider px-4 py-2 rounded-t-lg transition-colors whitespace-nowrap ${activeTab === 'logs' ? 'text-[#C5A358] border-b-2 border-[#C5A358]' : 'text-zinc-500 hover:text-zinc-800'}`}>Order Logs</button>
        <button onClick={() => setActiveTab('users')} className={`text-xs sm:text-sm font-semibold uppercase tracking-wider px-4 py-2 rounded-t-lg transition-colors whitespace-nowrap ${activeTab === 'users' ? 'text-[#C5A358] border-b-2 border-[#C5A358]' : 'text-zinc-500 hover:text-zinc-800'}`}>Manage Users</button>
      </div>

      {/* ========= TAB: PRODUCTS ========= */}
      {activeTab === 'products' && (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-zinc-100">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-zinc-800 flex items-center gap-2"><ShoppingBag size={20} /> Products ({products.length})</h2>
            <button onClick={() => { setIsModalOpen(true); setEditingProduct(null); resetForm(); }} className="flex items-center gap-2 bg-zinc-900 text-white px-4 py-2 rounded-lg hover:bg-zinc-800"><Plus size={16} /> Add Product</button>
          </div>
          <div className="flex gap-4 mb-6 flex-wrap">
             <input type="text" placeholder="New Category Name" value={newCategory} onChange={(e) => setNewCategory(e.target.value)} className="border rounded-lg px-4 py-2 flex-1 outline-none focus:border-[#C5A358] text-sm" />
             <button onClick={handleAddCategory} className="bg-[#C5A358] text-white px-4 py-2 rounded-lg hover:bg-[#b3996d] text-sm">Add Category</button>
          </div>
          <div className="flex flex-wrap gap-2 mb-4">
            {categories.map(cat => (
              <div key={cat} className="flex items-center gap-2 bg-zinc-100 px-3 py-1 rounded-full text-sm text-zinc-700">
                {cat}
                <button onClick={() => handleUpdateCategory(cat)} className="text-blue-500 hover:text-blue-700 transition-colors">
                  <Pencil size={14} />
                </button>
                <button onClick={() => handleDeleteCategory(cat)} className="text-red-500 hover:text-red-700 transition-colors">
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="text-xs uppercase text-zinc-500 border-b"><tr><th>Image</th><th>Name</th><th>Category</th><th>Stock</th><th>Price</th><th>Actions</th></tr></thead>
              <tbody>
                {products.map(p => (
                  <tr key={p.id} className="border-b border-zinc-50 hover:bg-zinc-50/50">
                    <td className="py-3 px-4"><img src={p.images[0] || '/placeholder.jpg'} className="w-12 h-12 rounded object-cover" /></td>
                    <td className="py-3 px-4 font-medium">{p.name}</td>
                    <td className="py-3 px-4 text-sm">{p.category}</td>
                    <td className="py-3 px-4 text-sm">{p.stock_count}</td>
                    <td className="py-3 px-4 text-sm">LKR {p.rent_price_per_day} / {p.purchase_price}</td>
                    <td className="py-3 px-4 flex gap-2">
                      <button onClick={() => { setEditingProduct(p); setFormData(p); setIsModalOpen(true); }} className="text-blue-600"><Pencil size={16} /></button>
                      <button onClick={() => handleDeleteProduct(p.id)} className="text-red-600"><Trash2 size={16} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========= TAB: PENDING ORDERS ========= */}
      {activeTab === 'pending' && (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-zinc-100">
          <h2 className="text-lg font-semibold text-zinc-800 mb-4">Pending Orders ({pendingOrders.length})</h2>
          {pendingOrders.length === 0 ? <p className="text-zinc-500 text-center py-8 text-sm">No pending orders.</p> : (
            <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
              {pendingOrders.map(order => (
                <div key={order.id} className="border border-zinc-100 rounded-xl p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div className="flex-1">
                    <p className="font-semibold text-sm text-zinc-900">Order ID: <span className="text-[#C5A358]">{order.order_id}</span></p>
                    <div className="flex items-center gap-2 mt-1">
                      {order.order_source === 'whatsapp' ? <span className="inline-flex items-center gap-1 bg-blue-100 text-blue-700 text-[9px] px-2 py-0.5 rounded-full"><MessageCircle size={12} /> WhatsApp</span> : <span className="inline-flex items-center gap-1 bg-green-100 text-green-700 text-[9px] px-2 py-0.5 rounded-full"><Globe size={12} /> System</span>}
                    </div>
                    <p className="text-xs text-zinc-500 mt-1">Customer: {order.customer_name} ({order.customer_mobile})</p>
                    <p className="text-xs text-zinc-500">Product: <span className="font-medium">{order.products?.name}</span> <span className="text-zinc-400">({order.products?.category})</span> - {order.order_type}</p>
                    <p className="text-xs text-zinc-500">Total: LKR {order.total_price}</p>
                  </div>
                  <div className="flex gap-2 w-full md:w-auto flex-wrap">
                    <button onClick={() => handleConfirmOrder(order)} className="flex-1 md:flex-none bg-[#C5A358] hover:bg-[#b3996d] text-white px-4 py-2 rounded-lg text-xs font-semibold"><CheckCircle size={16} /> Confirm</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ========= TAB: CONFIRMED RENTALS ========= */}
      {activeTab === 'confirmed_rentals' && (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-zinc-100">
          <h2 className="text-lg font-semibold text-zinc-800 mb-4 flex items-center gap-2"><Timer size={20} /> Confirmed Rentals ({confirmedRentalOrders.length})</h2>
          {confirmedRentalOrders.length === 0 ? <p className="text-zinc-500 text-center py-8 text-sm">No active rentals.</p> : (
            <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
              {confirmedRentalOrders.map(order => {
                const daysLeft = Math.ceil(14 - ((Date.now() - new Date(order.confirmed_at).getTime()) / (1000 * 60 * 60 * 24)));
                return (
                  <div key={order.id} className="border border-zinc-100 rounded-xl p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-l-4 border-l-blue-400">
                    <div className="flex-1">
                      <p className="font-semibold text-sm text-zinc-900">Order ID: <span className="text-[#C5A358]">{order.order_id}</span></p>
                      <p className="text-xs text-zinc-500 mt-1">Customer: {order.customer_name} ({order.customer_mobile})</p>
                      <p className="text-xs text-zinc-500">Product: <span className="font-medium">{order.products?.name}</span> <span className="text-zinc-400">({order.products?.category})</span></p>
                      <div className="flex items-center gap-1 mt-1 text-[10px] text-zinc-400">
                        <Clock size={12} /> {daysLeft > 0 ? `${daysLeft} days left to return` : 'Auto-returning soon'}
                      </div>
                    </div>
                    <div className="flex gap-2 w-full md:w-auto flex-wrap">
                      <button onClick={() => handleReturnConfirmed(order)} className="flex-1 md:flex-none bg-zinc-800 hover:bg-zinc-900 text-white px-4 py-2 rounded-lg text-xs font-semibold"><History size={16} /> Return</button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ========= TAB: SOLD ========= */}
      {activeTab === 'sold' && (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-zinc-100">
          <h2 className="text-lg font-semibold text-zinc-800 mb-4 flex items-center gap-2"><ShoppingBag size={20} /> Sold Items ({soldOrders.length})</h2>
          {soldOrders.length === 0 ? <p className="text-zinc-500 text-center py-8 text-sm">No sold items.</p> : (
            <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
              {soldOrders.map(order => (
                <div key={order.id} className="border border-zinc-100 rounded-xl p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-l-4 border-l-green-400">
                  <div className="flex-1">
                    <p className="font-semibold text-sm text-zinc-900">Order ID: <span className="text-[#C5A358]">{order.order_id}</span></p>
                    <p className="text-xs text-zinc-500 mt-1">Customer: {order.customer_name} ({order.customer_mobile})</p>
                    <p className="text-xs text-zinc-500">Product: <span className="font-medium">{order.products?.name}</span> <span className="text-zinc-400">({order.products?.category})</span></p>
                    <p className="text-xs text-zinc-500">Total: LKR {order.total_price}</p>
                  </div>
                  <div className="flex gap-2 w-full md:w-auto flex-wrap">
                    <button onClick={() => handleReturnConfirmed(order)} className="flex-1 md:flex-none bg-zinc-800 hover:bg-zinc-900 text-white px-4 py-2 rounded-lg text-xs font-semibold"><History size={16} /> Return</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ========= TAB: ORDER LOGS ========= */}
      {activeTab === 'logs' && (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-zinc-100">
          <h2 className="text-lg font-semibold text-zinc-800 mb-4 flex items-center gap-2"><History size={20} /> Order Logs</h2>
          <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-[10px] uppercase text-zinc-400 border-b"><tr><th>Order ID</th><th>Action</th><th>Performed By</th><th>Date</th></tr></thead>
              <tbody>
                {orderLogs.map(log => (
                  <tr key={log.id} className="border-b border-zinc-50">
                    <td className="py-2 px-4 text-[#C5A358] font-medium">{log.order_id}</td>
                    <td className="py-2 px-4 capitalize font-medium">{log.action}</td>
                    <td className="py-2 px-4 text-zinc-500">{log.performed_by}</td>
                    <td className="py-2 px-4 text-zinc-500">{new Date(log.created_at).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========= TAB: MANAGE USERS ========= */}
      {activeTab === 'users' && (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-zinc-100">
          <h2 className="text-lg font-semibold text-zinc-800 mb-4 flex items-center gap-2"><UserCog size={20} /> Promote Users to Admin</h2>
          <div className="flex gap-4 mb-6">
            <input type="email" placeholder="Enter user email" value={promoteEmail} onChange={(e) => setPromoteEmail(e.target.value)} className="flex-1 border rounded-lg px-4 py-2 outline-none focus:border-[#C5A358] text-sm" />
            <button onClick={handlePromoteUser} className="bg-[#C5A358] text-white px-4 py-2 rounded-lg hover:bg-[#b3996d] text-sm font-medium">Make Admin</button>
          </div>
          <div className="border-t border-zinc-100 pt-4">
            <h3 className="text-sm font-semibold text-zinc-700 mb-2">Registered Users</h3>
            <div className="overflow-x-auto max-h-[500px] overflow-y-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-[10px] uppercase text-zinc-400 border-b"><tr><th>Name</th><th>Email</th><th>Role</th><th>Mobile</th></tr></thead>
                <tbody>
                  {allUsers.map(u => (
                    <tr key={u.id} className="border-b border-zinc-50">
                      <td className="py-2 px-4 font-medium">{u.full_name || 'N/A'}</td>
                      <td className="py-2 px-4 text-zinc-500">{u.email}</td>
                      <td className="py-2 px-4"><span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${u.role === 'admin' ? 'bg-[#C5A358] text-white' : 'bg-zinc-100 text-zinc-600'}`}>{u.role || 'customer'}</span></td>
                      <td className="py-2 px-4 text-zinc-500">{u.mobile_number || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========= PRODUCT MODAL ========= */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[10000] p-4">
          <div className="bg-white max-w-2xl w-full p-6 rounded-2xl shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button onClick={() => setIsModalOpen(false)} className="absolute top-4 right-4 p-2 bg-zinc-100 rounded-full hover:bg-zinc-200"><X size={20} /></button>
            <h2 className="text-xl font-serif mb-4 text-center">{editingProduct ? 'Edit Product' : 'Add New Product'}</h2>
            <div className="space-y-3">
              <input type="text" placeholder="Product Name" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full border-2 border-[#C5A358] rounded-xl px-3 py-2 outline-none focus:border-[#b3996d] text-sm bg-transparent" />
              <select value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})} className="w-full border-2 border-[#C5A358] rounded-xl px-3 py-2 outline-none focus:border-[#b3996d] text-sm bg-transparent"><option>Select Category</option>{categories.map(c => <option key={c} value={c}>{c}</option>)}</select>
              <textarea placeholder="Description" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} className="w-full border-2 border-[#C5A358] rounded-xl px-3 py-2 outline-none h-24 resize-none text-sm bg-transparent" />
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center gap-2">
                  <input type="checkbox" id="rent" checked={formData.is_available_for_rent} onChange={(e) => setFormData({...formData, is_available_for_rent: e.target.checked})} className="w-4 h-4 rounded border-2 border-[#C5A358] accent-[#C5A358] cursor-pointer" />
                  <label htmlFor="rent" className="text-xs font-medium text-zinc-600 cursor-pointer min-w-[50px]">Rental</label>
                  <div className="flex-1 flex items-center border-2 border-[#C5A358] rounded-xl px-3 py-1.5 bg-transparent text-sm">
                    <span className="text-zinc-500 font-medium mr-1">LKR</span>
                    <input type="number" placeholder="0" value={formData.rent_price_per_day || ''} onChange={(e) => setFormData({...formData, rent_price_per_day: parseFloat(e.target.value)})} className="w-full bg-transparent outline-none text-zinc-800" />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <input type="checkbox" id="purchase" checked={formData.is_available_for_purchase} onChange={(e) => setFormData({...formData, is_available_for_purchase: e.target.checked})} className="w-4 h-4 rounded border-2 border-[#C5A358] accent-[#C5A358] cursor-pointer" />
                  <label htmlFor="purchase" className="text-xs font-medium text-zinc-600 cursor-pointer min-w-[50px]">Purchase</label>
                  <div className="flex-1 flex items-center border-2 border-[#C5A358] rounded-xl px-3 py-1.5 bg-transparent text-sm">
                    <span className="text-zinc-500 font-medium mr-1">LKR</span>
                    <input type="number" placeholder="0" value={formData.purchase_price || ''} onChange={(e) => setFormData({...formData, purchase_price: parseFloat(e.target.value)})} className="w-full bg-transparent outline-none text-zinc-800" />
                  </div>
                </div>
                
                {/* Stock Input */}
                <div className="flex items-center gap-2">
                  <label htmlFor="stock" className="text-xs font-medium text-zinc-600 cursor-pointer min-w-[50px]">Stock</label>
                  <input type="number" id="stock" placeholder="Count" 
                    value={typeof formData.stock_count === 'number' && !isNaN(formData.stock_count) ? formData.stock_count : ''} 
                    onChange={(e) => {
                      const val = parseInt(e.target.value);
                      setFormData({...formData, stock_count: isNaN(val) ? 0 : val});
                    }} 
                    className="flex-1 border-2 border-[#C5A358] rounded-xl px-3 py-1.5 outline-none focus:border-[#b3996d] text-sm bg-transparent" />
                </div>
              </div>
              
              <div className="border-2 border-dashed border-[#C5A358] rounded-xl p-4 flex flex-col items-center justify-center min-h-[140px] bg-[#FDFBF7]/50 relative">
                {uploading ? <div className="flex flex-col items-center gap-1 text-zinc-500"><Loader2 className="animate-spin" size={24} /> <span className="text-xs">Uploading...</span></div> : <label className="cursor-pointer flex flex-col items-center gap-1 text-zinc-600 hover:text-[#C5A358] w-full h-full justify-center"><Upload size={24} className="text-[#C5A358]" /><span className="text-xs font-medium">Upload Images</span><input type="file" className="hidden" accept="image/*" multiple onChange={handleMultipleImageUpload} /></label>}
                {formData.images.length > 0 && <div className="flex flex-wrap gap-1 mt-2 w-full justify-center border-t border-zinc-200 pt-2">{formData.images.map((url, i) => <div key={i} className="relative w-10 h-10 border border-zinc-200 rounded overflow-hidden bg-white shadow-sm group"><img src={url} className="w-full h-full object-cover" /><button onClick={() => { const newImgs = formData.images.filter((_, idx) => idx !== i); setFormData({...formData, images: newImgs}); }} className="absolute top-0 right-0 bg-red-500 text-white p-0.5 rounded-bl text-[8px] hover:bg-red-600"><X size={10} /></button></div>)}</div>}
              </div>
            </div>
            <div className="flex justify-end mt-4"><button onClick={handleSaveProduct} className="bg-[#C5A358] hover:bg-[#b3996d] text-white font-bold px-8 py-2 rounded-xl shadow-md tracking-wider uppercase text-xs">SAVE</button></div>
          </div>
        </div>
      )}
    </div>
  );
}