import { supabase } from '../config/supabase';

export const authService = {
  async login(email: string, password: string) {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
  },

  async register(email: string, password: string, name: string) {
    const { error: signUpError, data } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: name
        }
      }
    });

    if (signUpError) throw signUpError;

    if (data.user) {
      const { error: profileError } = await supabase
        .from('users')
        .insert([{ 
          id: data.user.id, 
          name,
          created_at: new Date().toISOString()
        }]);

      if (profileError) throw profileError;
    }
  },

  async logout() {
    await supabase.auth.signOut();
  }
};