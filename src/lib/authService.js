import { supabase } from './supabase.js';

/**
 * User Authentication Service
 */

export const authService = {
  /**
   * Sign up a new user
   * @param {string} email - User email
   * @param {string} password - User password
   * @param {object} metadata - Additional user metadata (name, age, etc.)
   * @returns {Promise} - User session or error
   */
  async signUp(email, password, metadata = {}) {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: metadata,
        },
      });

      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Sign up error:', error.message);
      return { success: false, error: error.message };
    }
  },

  /**
   * Sign in existing user
   * @param {string} email - User email
   * @param {string} password - User password
   * @returns {Promise} - User session or error
   */
  async signIn(email, password) {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Sign in error:', error.message);
      return { success: false, error: error.message };
    }
  },

  /**
   * Sign out current user
   * @returns {Promise}
   */
  async signOut() {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      return { success: true };
    } catch (error) {
      console.error('Sign out error:', error.message);
      return { success: false, error: error.message };
    }
  },

  /**
   * Get current user session
   * @returns {Promise} - Current session or null
   */
  async getCurrentSession() {
    try {
      const { data, error } = await supabase.auth.getSession();
      if (error) throw error;
      return data.session;
    } catch (error) {
      console.error('Get session error:', error.message);
      return null;
    }
  },

  /**
   * Get current user
   * @returns {Promise} - Current user or null
   */
  async getCurrentUser() {
    try {
      const { data, error } = await supabase.auth.getUser();
      if (error) throw error;
      return data.user;
    } catch (error) {
      console.error('Get user error:', error.message);
      return null;
    }
  },

  /**
   * Update user profile
   * @param {object} updates - Fields to update (email, password, user_metadata, etc.)
   * @returns {Promise}
   */
  async updateProfile(updates) {
    try {
      const { data, error } = await supabase.auth.updateUser(updates);
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Update profile error:', error.message);
      return { success: false, error: error.message };
    }
  },

  /**
   * Reset password
   * @param {string} email - User email
   * @returns {Promise}
   */
  async resetPassword(email) {
    try {
      const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Reset password error:', error.message);
      return { success: false, error: error.message };
    }
  },

  /**
   * Subscribe to auth state changes
   * @param {function} callback - Function to call on auth state change
   * @returns {function} - Unsubscribe function
   */
  onAuthStateChange(callback) {
    return supabase.auth.onAuthStateChange(callback);
  },
};
