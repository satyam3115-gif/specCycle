
import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import ProductCard from './components/ProductCard';
import { SpecItem, RefurbishmentStatus, ItemCondition, CartItem, Prescription, ShippingDetails, User, Order } from './types';
import { MOCK_ITEMS } from './constants';
import { analyzeEyewearImage } from './services/geminiService';
import { supabase, supabaseService } from './services/supabase';

type Side = 'front' | 'left' | 'right';
type CheckoutStep = 'cart' | 'prescription' | 'shipping' | 'payment' | 'success';
type ViewType = 'home' | 'marketplace' | 'sell' | 'cart' | 'login' | 'profile' | 'admin';

const App: React.FC = () => {
  const [view, setView] = useState<ViewType>('home');
  const [inventory, setInventory] = useState<SpecItem[]>([]);
  const [allOrders, setAllOrders] = useState<Order[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // --- Auth Sync ---
  useEffect(() => {
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        setCurrentUser({
          id: session.user.id,
          email: session.user.email!,
          name: session.user.user_metadata.name || 'User',
          role: session.user.user_metadata.role || 'user',
          joinDate: new Date(session.user.created_at).toLocaleDateString()
        });
      }
      setLoading(false);
    };
    checkUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setCurrentUser({
          id: session.user.id,
          email: session.user.email!,
          name: session.user.user_metadata.name || 'User',
          role: session.user.user_metadata.role || 'user',
          joinDate: new Date(session.user.created_at).toLocaleDateString()
        });
      } else {
        setCurrentUser(null);
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  // --- Data Sync ---
  useEffect(() => {
    const loadData = async () => {
      try {
        const items = await supabaseService.fetchInventory();
        setInventory(items.length > 0 ? items : MOCK_ITEMS);
        
        if (currentUser) {
          const orders = await supabaseService.fetchOrders(currentUser.role === 'admin' ? undefined : currentUser.id);
          setAllOrders(orders);
        }
      } catch (err) {
        console.error("Data sync error, using mocks:", err);
        setInventory(MOCK_ITEMS);
      }
    };
    loadData();
  }, [currentUser, view]);

  // UI States
  const [loginMode, setLoginMode] = useState<'signin' | 'signup'>('signin');
  const [loginForm, setLoginForm] = useState({ email: '', password: '', name: '' });
  const [checkoutStep, setCheckoutStep] = useState<CheckoutStep>('cart');
  const [prescriptions, setPrescriptions] = useState<Record<string, Prescription>>({});
  const [shipping, setShipping] = useState<ShippingDetails>({
    fullName: '', address: '', city: '', zipCode: '', phone: ''
  });
  const [paymentData, setPaymentData] = useState({ card: '', expiry: '', cvv: '' });

  // Sell States
  const [uploading, setUploading] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<any>(null);
  const [previewImages, setPreviewImages] = useState<Record<Side, string | null>>({
    front: null, left: null, right: null
  });
  const [manualDetails, setManualDetails] = useState({
    brand: '', model: '', originalPrice: '', purchaseYear: new Date().getFullYear().toString(),
    material: 'Acetate', hasPrescription: false, additionalNotes: ''
  });

  const handleLogout = async () => {
    await supabaseService.signOut();
    setCurrentUser(null);
    setView('home');
    setCart([]);
  };

  const runAnalysis = async () => {
    const imagesToAnalyze = Object.entries(previewImages)
      .filter(([_, data]) => !!data)
      .map(([side, data]) => ({
        data: (data as string).split(',')[1],
        label: side
      }));

    if (imagesToAnalyze.length === 0) return alert("Upload at least a front photo.");
    
    setUploading(true);
    try {
      const analysis = await analyzeEyewearImage(imagesToAnalyze);
      setAiAnalysis(analysis);
      setManualDetails(prev => ({ ...prev, brand: analysis.brand, model: analysis.model }));
    } catch (err) {
      alert("AI analysis failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const finalizeListing = async () => {
    if (!aiAnalysis) return;
    setUploading(true);
    try {
      const response = await fetch(previewImages.front!);
      const blob = await response.blob();
      const imageUrl = await supabaseService.uploadImage(blob);
      if (!imageUrl) throw new Error("Storage upload failed");

      const newItem: Partial<SpecItem> = {
        sellerId: currentUser?.id,
        brand: manualDetails.brand || aiAnalysis.brand,
        model: manualDetails.model || aiAnalysis.model,
        type: aiAnalysis.type as any,
        condition: aiAnalysis.estimatedCondition as ItemCondition,
        description: manualDetails.additionalNotes || 'Premium Refurbished Pair.',
        sellerPrice: aiAnalysis.suggestedSellerPrice,
        resalePrice: aiAnalysis.suggestionResalePrice,
        imageUrl,
        status: RefurbishmentStatus.PENDING_COLLECTION,
        material: manualDetails.material,
        aiAnalysis: {
          frameIntegrity: aiAnalysis.confidence * 100,
          lensClarity: 85,
          recommendedRefurb: aiAnalysis.recommendedRefurbishment
        }
      };

      await supabaseService.createItem(newItem);
      alert("Submitted! Our team will contact you for pickup.");
      setView('profile');
    } catch (err: any) {
      alert(err.message);
    } finally {
      setUploading(false);
      setAiAnalysis(null);
      setPreviewImages({ front: null, left: null, right: null });
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-indigo-900">
      <div className="animate-spin rounded-full h-12 w-12 border-4 border-white border-t-transparent"></div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar currentView={view} setView={setView} cartCount={cart.length} user={currentUser} onLogout={handleLogout} />
      
      <main className="flex-1">
        {view === 'home' && (
          <div className="space-y-16 pb-20">
            <header className="relative py-32 bg-slate-900 overflow-hidden">
              <div className="absolute inset-0 opacity-30">
                <div className="absolute top-0 -left-20 w-96 h-96 bg-indigo-500 rounded-full blur-3xl"></div>
                <div className="absolute bottom-0 -right-20 w-96 h-96 bg-cyan-500 rounded-full blur-3xl"></div>
              </div>
              <div className="max-w-7xl mx-auto px-4 relative z-10 text-center">
                <h1 className="text-6xl md:text-8xl font-black text-white mb-8 tracking-tighter">
                  EYEWEAR FOR <br/> <span className="text-indigo-400">THE NEXT LIFE</span>
                </h1>
                <p className="text-xl text-slate-300 mb-12 max-w-2xl mx-auto font-medium">
                  We collect, refurbish, and find new homes for premium frames. Sustainable vision, shared profit.
                </p>
                <div className="flex flex-col sm:flex-row justify-center gap-6">
                  <button onClick={() => setView('marketplace')} className="px-10 py-5 bg-indigo-600 text-white font-bold rounded-2xl shadow-2xl hover:bg-indigo-700 transition-all active:scale-95">
                    Browse Catalog
                  </button>
                  <button onClick={() => setView('sell')} className="px-10 py-5 bg-white text-slate-900 font-bold rounded-2xl shadow-2xl hover:bg-slate-50 transition-all active:scale-95">
                    Sell Your Pair
                  </button>
                </div>
              </div>
            </header>

            <section className="max-w-7xl mx-auto px-4">
              <div className="flex justify-between items-end mb-12">
                <div>
                  <h2 className="text-3xl font-black text-slate-900">Featured Collections</h2>
                  <p className="text-slate-500">Expertly polished and ready for your prescription.</p>
                </div>
                <button onClick={() => setView('marketplace')} className="text-indigo-600 font-bold hover:underline">See All</button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                {inventory.filter(i => i.status === RefurbishmentStatus.READY_FOR_SALE).slice(0, 3).map(item => (
                  <ProductCard key={item.id} item={item} onAddToCart={(it) => { setCart([...cart, {...it, quantity: 1}]); alert('Added!'); }} />
                ))}
              </div>
            </section>
          </div>
        )}

        {view === 'sell' && (
          <div className="max-w-5xl mx-auto px-4 py-16">
            <div className="bg-white rounded-[32px] shadow-2xl border border-slate-100 overflow-hidden">
              <div className="grid lg:grid-cols-2">
                <div className="p-12 bg-slate-50 border-r border-slate-100">
                  <h2 className="text-3xl font-black mb-8">1. Upload Angles</h2>
                  <div className="space-y-6">
                    {(['front', 'left', 'right'] as Side[]).map(side => (
                      <div key={side}>
                        <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-3">{side} View</label>
                        <div className="relative aspect-video bg-white rounded-2xl border-2 border-dashed border-slate-200 flex items-center justify-center overflow-hidden hover:border-indigo-400 transition-colors group">
                          {previewImages[side] ? (
                            <img src={previewImages[side]!} className="w-full h-full object-cover" />
                          ) : (
                            <label className="cursor-pointer text-center p-4">
                              <span className="text-indigo-600 font-bold block mb-1">Click to Capture</span>
                              <span className="text-[10px] text-slate-400">JPG or PNG</span>
                              <input type="file" className="hidden" accept="image/*" onChange={(e) => {
                                const f = e.target.files?.[0]; if(f) {
                                  const r = new FileReader(); r.onload = () => setPreviewImages(p => ({...p, [side]: r.result as string})); r.readAsDataURL(f);
                                }
                              }} />
                            </label>
                          )}
                        </div>
                      </div>
                    ))}
                    {!aiAnalysis && (
                      <button onClick={runAnalysis} disabled={uploading || !previewImages.front} className="w-full py-5 bg-indigo-600 text-white font-bold rounded-2xl shadow-xl disabled:opacity-50 mt-4">
                        {uploading ? 'Analyzing Frames...' : 'Calculate Quote'}
                      </button>
                    )}
                  </div>
                </div>

                <div className="p-12 flex flex-col justify-center">
                  {aiAnalysis ? (
                    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                      <div className="mb-8">
                        <span className="px-3 py-1 bg-emerald-100 text-emerald-700 text-[10px] font-black uppercase rounded-full">AI Analysis Complete</span>
                        <h3 className="text-4xl font-black text-slate-900 mt-4">₹{aiAnalysis.suggestedSellerPrice.toLocaleString('en-IN')}</h3>
                        <p className="text-slate-500 font-medium">Guaranteed Cash Offer</p>
                      </div>
                      <div className="space-y-4 mb-10">
                         <div className="flex justify-between text-sm py-2 border-b border-slate-50">
                           <span className="text-slate-400">Condition</span>
                           <span className="font-bold text-slate-900">{aiAnalysis.estimatedCondition}</span>
                         </div>
                         <div className="flex justify-between text-sm py-2 border-b border-slate-50">
                           <span className="text-slate-400">Detected Brand</span>
                           <input value={manualDetails.brand} onChange={e => setManualDetails({...manualDetails, brand: e.target.value})} className="text-right font-bold text-indigo-600 outline-none" />
                         </div>
                      </div>
                      <button onClick={finalizeListing} disabled={uploading} className="w-full py-5 bg-slate-900 text-white font-bold rounded-2xl shadow-xl hover:bg-indigo-600 transition-all">
                        {uploading ? 'Finalizing...' : 'Accept Offer & Collect'}
                      </button>
                    </div>
                  ) : (
                    <div className="text-center py-20">
                      <div className="w-20 h-20 bg-indigo-50 rounded-3xl flex items-center justify-center mx-auto mb-6">
                        <svg className="w-10 h-10 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
                      </div>
                      <h3 className="text-xl font-bold mb-2">Smart Quote Engine</h3>
                      <p className="text-slate-400 text-sm">Upload front, left and right views. Our AI checks for scratches, hinge tension and frame integrity to give you the best price.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {view === 'admin' && (
          <div className="max-w-7xl mx-auto px-4 py-16">
            <header className="mb-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <h1 className="text-5xl font-black text-slate-900">Owner Studio</h1>
                <p className="text-slate-500 font-medium">Operations Dashboard • Refurbishment Pipeline</p>
              </div>
              <div className="flex gap-4">
                <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Orders</p>
                  <p className="text-2xl font-black text-indigo-600">{allOrders.length}</p>
                </div>
                <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Inventory Value</p>
                  <p className="text-2xl font-black text-emerald-600">₹{inventory.reduce((a,b)=>a+(b.resalePrice||0),0).toLocaleString('en-IN')}</p>
                </div>
              </div>
            </header>

            <div className="grid lg:grid-cols-2 gap-12">
              <section>
                <h3 className="text-xl font-black mb-8">Refurbishment Pipeline</h3>
                <div className="space-y-4">
                  {inventory.map(item => (
                    <div key={item.id} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-6 group hover:shadow-md transition-shadow">
                      <img src={item.imageUrl} className="w-24 h-24 rounded-2xl object-cover" />
                      <div className="flex-1">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="font-bold text-slate-900">{item.brand}</h4>
                            <p className="text-xs text-slate-400">{item.model}</p>
                          </div>
                          <select 
                            className="text-[10px] font-black uppercase tracking-tighter bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-full outline-none appearance-none"
                            value={item.status}
                            onChange={(e) => supabaseService.updateItemStatus(item.id, e.target.value as any).then(() => window.location.reload())}
                          >
                            {Object.values(RefurbishmentStatus).map(s => <option key={s} value={s}>{s}</option>)}
                          </select>
                        </div>
                        <div className="mt-4 flex gap-4">
                          <div className="text-[10px] font-bold">
                            <span className="text-slate-400 uppercase block">Purchase</span>
                            <span>₹{item.sellerPrice.toLocaleString('en-IN')}</span>
                          </div>
                          <div className="text-[10px] font-bold">
                            <span className="text-slate-400 uppercase block">Resale</span>
                            <span className="text-indigo-600">₹{item.resalePrice?.toLocaleString('en-IN')}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section>
                <h3 className="text-xl font-black mb-8">Order Fulfillment</h3>
                <div className="space-y-6">
                  {allOrders.map(order => (
                    <div key={order.id} className="bg-slate-900 p-8 rounded-[32px] text-white shadow-2xl relative overflow-hidden">
                      <div className="absolute top-0 right-0 p-8 opacity-10">
                        <svg className="w-32 h-32" fill="currentColor" viewBox="0 0 20 20"><path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z"/></svg>
                      </div>
                      <div className="relative z-10">
                        <div className="flex justify-between mb-8 border-b border-white/10 pb-6">
                          <div>
                            <p className="text-[10px] font-black text-white/40 uppercase tracking-widest">{order.id}</p>
                            <h4 className="text-xl font-bold">{order.customerName}</h4>
                          </div>
                          <div className="text-right">
                            <p className="text-2xl font-black text-indigo-400">₹{order.total.toLocaleString('en-IN')}</p>
                            <p className="text-[10px] text-white/40 font-bold uppercase">{order.status}</p>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-8 mb-8">
                          <div className="text-xs">
                            <p className="font-black uppercase text-white/30 mb-2">Shipping</p>
                            <p>{order.shippingDetails.address}</p>
                            <p>{order.shippingDetails.city}, {order.shippingDetails.zipCode}</p>
                            <p className="text-indigo-300 mt-2">{order.shippingDetails.phone}</p>
                          </div>
                          <div className="text-xs">
                            <p className="font-black uppercase text-white/30 mb-2">Prescription</p>
                            {Object.values(order.prescriptions).map((p, idx) => (
                              <div key={idx} className="font-mono text-[10px]">
                                OD: {p.odSph} / {p.odCyl} x {p.odAxis}<br/>
                                OS: {p.osSph} / {p.osCyl} x {p.osAxis}<br/>
                                PD: {p.pd}mm
                              </div>
                            ))}
                          </div>
                        </div>
                        <button className="w-full py-4 bg-white text-slate-900 font-black rounded-2xl hover:bg-indigo-400 transition-colors">Generate Shipping Label</button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>
        )}
      </main>

      <footer className="bg-white border-t border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center text-white font-bold text-2xl mx-auto mb-8 shadow-xl shadow-slate-200">S</div>
          <h4 className="text-xl font-black text-slate-900 mb-4">SpecCycle Marketplace</h4>
          <p className="text-slate-400 text-sm max-w-sm mx-auto leading-relaxed">The ethical choice for eyewear. Refurbishing the world's vision, one pair at a time.</p>
          <div className="mt-12 pt-12 border-t border-slate-50 flex flex-col md:flex-row justify-between items-center gap-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            <span>Mumbai • Bangalore • Delhi</span>
            <span>© 2024 SpecCycle Tech. All rights reserved.</span>
            <span>Terms & Privacy</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
