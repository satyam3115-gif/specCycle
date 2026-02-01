
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.0';
import { User, SpecItem, Order, RefurbishmentStatus } from '../types';

// These environment variables should be configured in your hosting provider (e.g., Netlify, Vercel)
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("Missing Supabase Environment Variables. Check your Vercel settings!");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const supabaseService = {
  // --- Auth ---
  async signUp(email: string, password: string, name: string) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name, role: 'user' } }
    });
    return { data, error };
  },

  async signIn(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    return { data, error };
  },

  async signOut() {
    await supabase.auth.signOut();
  },

  // --- Storage ---
  async uploadImage(file: Blob, bucket: string = 'eyewear-images'): Promise<string | null> {
    const fileName = `${Math.random().toString(36).substring(2)}_${Date.now()}.jpg`;
    const { data, error } = await supabase.storage.from(bucket).upload(fileName, file);
    if (error) {
      console.error('Upload error:', error);
      return null;
    }
    const { data: urlData } = supabase.storage.from(bucket).getPublicUrl(fileName);
    return urlData.publicUrl;
  },

  // --- Database: Items ---
  async fetchInventory(): Promise<SpecItem[]> {
    const { data, error } = await supabase
      .from('items')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data as SpecItem[];
  },

  async createItem(item: Partial<SpecItem>) {
    const { data, error } = await supabase.from('items').insert([item]).select();
    if (error) throw error;
    return data[0];
  },

  async updateItemStatus(id: string, status: RefurbishmentStatus) {
    const { error } = await supabase.from('items').update({ status }).eq('id', id);
    if (error) throw error;
  },

  // --- Database: Orders ---
  async fetchOrders(userId?: string): Promise<Order[]> {
    let query = supabase.from('orders').select('*').order('created_at', { ascending: false });
    if (userId) query = query.eq('user_id', userId);
    
    const { data, error } = await query;
    if (error) throw error;
    return data as Order[];
  },

  async createOrder(order: Partial<Order>) {
    const { data, error } = await supabase.from('orders').insert([order]).select();
    if (error) throw error;
    return data[0];
  }
};
