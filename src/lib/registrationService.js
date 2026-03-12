import { supabase } from './supabase.js';
import { authService } from './authService.js';

/**
 * User Registration Service
 * Handles user registration data and profile operations
 */

export const registrationService = {
  /**
   * Register a new user with profile data
   * @param {string} email - User email
   * @param {string} password - User password
   * @param {string} name - Full name
   * @param {string} gender - Gender (male, female, other, prefer_not_to_say)
   * @returns {Promise}
   */
  async registerUser(email, password, name, gender = 'prefer_not_to_say') {
    try {
      // Step 1: Create auth account
      const signUpResult = await authService.signUp(email, password, {
        name,
        gender
      });

      if (!signUpResult.success) {
        throw new Error(signUpResult.error);
      }

      const userId = signUpResult.data?.user?.id;

      // Step 2: Save registration data to database
      const { data, error } = await supabase
        .from('user_registrations')
        .insert({
          id: userId,
          email,
          name,
          gender
        })
        .select()
        .single();

      if (error) throw error;

      return {
        success: true,
        message: 'User registered successfully. Please check your email.',
        data: {
          user: signUpResult.data.user,
          registration: data
        }
      };
    } catch (error) {
      console.error('Registration error:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  },

  /**
   * Get user registration data
   * @param {string} userId - User ID
   * @returns {Promise}
   */
  async getUserRegistration(userId) {
    try {
      const { data, error } = await supabase
        .from('user_registrations')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) throw error;

      return {
        success: true,
        data
      };
    } catch (error) {
      console.error('Get registration error:', error.message);
      return {
        success: false,
        error: error.message,
        data: null
      };
    }
  },

  /**
   * Update user registration data
   * @param {string} userId - User ID
   * @param {object} updates - Fields to update (name, gender, etc.)
   * @returns {Promise}
   */
  async updateUserRegistration(userId, updates) {
    try {
      const { data, error } = await supabase
        .from('user_registrations')
        .update(updates)
        .eq('id', userId)
        .select()
        .single();

      if (error) throw error;

      return {
        success: true,
        data
      };
    } catch (error) {
      console.error('Update registration error:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  },

  /**
   * Log user login activity
   * @param {string} userId - User ID
   * @param {string} email - User email
   * @returns {Promise}
   */
  async logLogin(userId, email) {
    try {
      const { data, error } = await supabase
        .from('user_login_logs')
        .insert({
          user_id: userId,
          email,
          device_info: navigator.userAgent,
          ip_address: 'client-side'
        })
        .select()
        .single();

      if (error) throw error;

      return {
        success: true,
        data
      };
    } catch (error) {
      console.error('Log login error:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  },

  /**
   * Get user login history
   * @param {string} userId - User ID
   * @param {number} limit - Number of logs to retrieve (default: 20)
   * @returns {Promise}
   */
  async getLoginHistory(userId, limit = 20) {
    try {
      const { data, error } = await supabase
        .from('user_login_logs')
        .select('*')
        .eq('user_id', userId)
        .order('login_time', { ascending: false })
        .limit(limit);

      if (error) throw error;

      return {
        success: true,
        data
      };
    } catch (error) {
      console.error('Get login history error:', error.message);
      return {
        success: false,
        error: error.message,
        data: []
      };
    }
  },

  /**
   * Get user complete profile (auth + registration data)
   * @param {string} userId - User ID
   * @returns {Promise}
   */
  async getCompleteProfile(userId) {
    try {
      // Get registration data
      const { data: registration, error: regError } = await supabase
        .from('user_registrations')
        .select('*')
        .eq('id', userId)
        .single();

      if (regError) throw regError;

      // Get current auth user
      const authUser = await authService.getCurrentUser();

      return {
        success: true,
        data: {
          id: userId,
          email: registration.email,
          name: registration.name,
          gender: registration.gender,
          created_at: registration.created_at,
          updated_at: registration.updated_at,
          auth_user: authUser
        }
      };
    } catch (error) {
      console.error('Get complete profile error:', error.message);
      return {
        success: false,
        error: error.message,
        data: null
      };
    }
  },

  /**
   * Check if email is already registered
   * @param {string} email - Email to check
   * @returns {Promise<boolean>}
   */
  async isEmailRegistered(email) {
    try {
      const { data, error } = await supabase
        .from('user_registrations')
        .select('id')
        .eq('email', email)
        .single();

      if (error && error.code === 'PGRST116') {
        // Not found
        return false;
      }

      if (error) throw error;

      return !!data;
    } catch (error) {
      console.error('Email check error:', error.message);
      return false;
    }
  },

  /**
   * Delete user account (requires user authentication)
   * @param {string} userId - User ID
   * @returns {Promise}
   */
  async deleteUserAccount(userId) {
    try {
      // Delete registration data first
      const { error: regError } = await supabase
        .from('user_registrations')
        .delete()
        .eq('id', userId);

      if (regError) throw regError;

      // Delete login logs
      const { error: logsError } = await supabase
        .from('user_login_logs')
        .delete()
        .eq('user_id', userId);

      if (logsError) throw logsError;

      // Note: Auth user deletion must be done through Supabase Dashboard or admin API
      // Regular users cannot delete their own auth accounts from client

      return {
        success: true,
        message: 'Account data deleted. Contact support to delete auth account.'
      };
    } catch (error) {
      console.error('Delete account error:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  },

  /**
   * Get user statistics
   * @param {string} userId - User ID
   * @returns {Promise}
   */
  async getUserStats(userId) {
    try {
      // Get login count
      const { count: loginCount, error: countError } = await supabase
        .from('user_login_logs')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId);

      if (countError) throw countError;

      // Get last login
      const { data: lastLogin } = await supabase
        .from('user_login_logs')
        .select('login_time')
        .eq('user_id', userId)
        .order('login_time', { ascending: false })
        .limit(1)
        .single();

      // Get first login
      const { data: firstLogin } = await supabase
        .from('user_login_logs')
        .select('login_time')
        .eq('user_id', userId)
        .order('login_time', { ascending: true })
        .limit(1)
        .single();

      return {
        success: true,
        data: {
          total_logins: loginCount || 0,
          first_login: firstLogin?.login_time,
          last_login: lastLogin?.login_time
        }
      };
    } catch (error) {
      console.error('Get stats error:', error.message);
      return {
        success: false,
        error: error.message,
        data: null
      };
    }
  }
};
