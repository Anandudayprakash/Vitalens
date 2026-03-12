import { supabase } from './supabase.js';

/**
 * Database Service for VitaLens
 * Handles all database operations for users, vitals, medications, etc.
 */

export const dbService = {
  /**
   * ===== USER DATA OPERATIONS =====
   */

  /**
   * Get user profile
   * @param {string} userId - User ID
   * @returns {Promise}
   */
  async getUserProfile(userId) {
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Get user profile error:', error.message);
      return { success: false, error: error.message };
    }
  },

  /**
   * Create or update user profile
   * @param {string} userId - User ID
   * @param {object} profileData - Profile data
   * @returns {Promise}
   */
  async upsertUserProfile(userId, profileData) {
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .upsert({
          id: userId,
          ...profileData,
          updated_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Upsert user profile error:', error.message);
      return { success: false, error: error.message };
    }
  },

  /**
   * ===== VITAL READINGS OPERATIONS =====
   */

  /**
   * Save vital reading
   * @param {string} userId - User ID
   * @param {object} vitalData - Heart rate, SPO2, stress, etc.
   * @returns {Promise}
   */
  async saveVitalReading(userId, vitalData) {
    try {
      const { data, error } = await supabase
        .from('vital_readings')
        .insert({
          user_id: userId,
          ...vitalData,
          recorded_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Save vital reading error:', error.message);
      return { success: false, error: error.message };
    }
  },

  /**
   * Get recent vital readings
   * @param {string} userId - User ID
   * @param {number} limit - Number of readings to fetch (default: 30)
   * @returns {Promise}
   */
  async getRecentVitals(userId, limit = 30) {
    try {
      const { data, error } = await supabase
        .from('vital_readings')
        .select('*')
        .eq('user_id', userId)
        .order('recorded_at', { ascending: false })
        .limit(limit);

      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Get recent vitals error:', error.message);
      return { success: false, error: error.message };
    }
  },

  /**
   * Get vital readings for date range
   * @param {string} userId - User ID
   * @param {string} startDate - Start date (ISO format)
   * @param {string} endDate - End date (ISO format)
   * @returns {Promise}
   */
  async getVitalsRange(userId, startDate, endDate) {
    try {
      const { data, error } = await supabase
        .from('vital_readings')
        .select('*')
        .eq('user_id', userId)
        .gte('recorded_at', startDate)
        .lte('recorded_at', endDate)
        .order('recorded_at', { ascending: false });

      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Get vitals range error:', error.message);
      return { success: false, error: error.message };
    }
  },

  /**
   * ===== MEDICATION OPERATIONS =====
   */

  /**
   * Get user medications
   * @param {string} userId - User ID
   * @returns {Promise}
   */
  async getMedications(userId) {
    try {
      const { data, error } = await supabase
        .from('medications')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Get medications error:', error.message);
      return { success: false, error: error.message };
    }
  },

  /**
   * Add medication
   * @param {string} userId - User ID
   * @param {object} medData - Medication data
   * @returns {Promise}
   */
  async addMedication(userId, medData) {
    try {
      const { data, error } = await supabase
        .from('medications')
        .insert({
          user_id: userId,
          ...medData,
          created_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Add medication error:', error.message);
      return { success: false, error: error.message };
    }
  },

  /**
   * Update medication
   * @param {string} medId - Medication ID
   * @param {object} updates - Fields to update
   * @returns {Promise}
   */
  async updateMedication(medId, updates) {
    try {
      const { data, error } = await supabase
        .from('medications')
        .update(updates)
        .eq('id', medId)
        .select()
        .single();

      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Update medication error:', error.message);
      return { success: false, error: error.message };
    }
  },

  /**
   * Delete medication
   * @param {string} medId - Medication ID
   * @returns {Promise}
   */
  async deleteMedication(medId) {
    try {
      const { error } = await supabase
        .from('medications')
        .delete()
        .eq('id', medId);

      if (error) throw error;
      return { success: true };
    } catch (error) {
      console.error('Delete medication error:', error.message);
      return { success: false, error: error.message };
    }
  },

  /**
   * ===== SYMPTOM LOGS OPERATIONS =====
   */

  /**
   * Save symptom log
   * @param {string} userId - User ID
   * @param {object} symptomData - Symptoms, severity, notes, analysis
   * @returns {Promise}
   */
  async saveSymptomLog(userId, symptomData) {
    try {
      const { data, error } = await supabase
        .from('symptom_logs')
        .insert({
          user_id: userId,
          ...symptomData,
          created_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Save symptom log error:', error.message);
      return { success: false, error: error.message };
    }
  },

  /**
   * Get symptom history
   * @param {string} userId - User ID
   * @param {number} limit - Number of entries (default: 30)
   * @returns {Promise}
   */
  async getSymptomHistory(userId, limit = 30) {
    try {
      const { data, error } = await supabase
        .from('symptom_logs')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Get symptom history error:', error.message);
      return { success: false, error: error.message };
    }
  },

  /**
   * ===== REPORTS/ANALYTICS OPERATIONS =   */

  /**
   * Get health summary
   * @param {string} userId - User ID
   * @returns {Promise}
   */
  async getHealthSummary(userId) {
    try {
      const { data, error } = await supabase
        .from('health_summaries')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (error && error.code !== 'PGRST116') throw error; // 'not found' is ok
      return { success: true, data };
    } catch (error) {
      console.error('Get health summary error:', error.message);
      return { success: false, error: error.message };
    }
  },

  /**
   * Save health summary
   * @param {string} userId - User ID
   * @param {object} summaryData - Summary metrics
   * @returns {Promise}
   */
  async saveHealthSummary(userId, summaryData) {
    try {
      const { data, error } = await supabase
        .from('health_summaries')
        .insert({
          user_id: userId,
          ...summaryData,
          created_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Save health summary error:', error.message);
      return { success: false, error: error.message };
    }
  },

  /**
   * ===== GENERIC OPERATIONS =====
   */

  /**
   * Execute raw query
   * @param {string} table - Table name
   * @param {string} operation - 'select', 'insert', 'update', 'delete'
   * @param {object} options - Query options
   * @returns {Promise}
   */
  async query(table, operation = 'select', options = {}) {
    try {
      let query = supabase.from(table)[operation](options.data);

      // Apply filters if provided
      if (options.filters) {
        Object.entries(options.filters).forEach(([key, value]) => {
          query = query.eq(key, value);
        });
      }

      // Apply ordering if provided
      if (options.orderBy) {
        query = query.order(options.orderBy.column, {
          ascending: options.orderBy.ascending !== false,
        });
      }

      // Apply limit if provided
      if (options.limit) {
        query = query.limit(options.limit);
      }

      const { data, error } = await query;
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error(`Query error on ${table}:`, error.message);
      return { success: false, error: error.message };
    }
  },
};
