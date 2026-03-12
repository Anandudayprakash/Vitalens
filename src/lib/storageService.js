import { supabase } from './supabase.js';

/**
 * Storage Service for VitaLens
 * Handles file uploads and downloads from Supabase Storage
 */

export const storageService = {
  /**
   * Upload file to storage
   * @param {string} bucket - Bucket name (e.g., 'reports', 'avatars')
   * @param {string} path - File path in bucket
   * @param {File} file - File object
   * @returns {Promise}
   */
  async uploadFile(bucket, path, file) {
    try {
      const { data, error } = await supabase.storage
        .from(bucket)
        .upload(path, file, {
          cacheControl: '3600',
          upsert: true,
        });

      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Upload file error:', error.message);
      return { success: false, error: error.message };
    }
  },

  /**
   * Get public URL for file
   * @param {string} bucket - Bucket name
   * @param {string} path - File path
   * @returns {string} - Public URL
   */
  getPublicUrl(bucket, path) {
    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    return data?.publicUrl;
  },

  /**
   * Download file
   * @param {string} bucket - Bucket name
   * @param {string} path - File path
   * @returns {Promise}
   */
  async downloadFile(bucket, path) {
    try {
      const { data, error } = await supabase.storage
        .from(bucket)
        .download(path);

      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Download file error:', error.message);
      return { success: false, error: error.message };
    }
  },

  /**
   * Delete file
   * @param {string} bucket - Bucket name
   * @param {string} path - File path
   * @returns {Promise}
   */
  async deleteFile(bucket, path) {
    try {
      const { error } = await supabase.storage
        .from(bucket)
        .remove([path]);

      if (error) throw error;
      return { success: true };
    } catch (error) {
      console.error('Delete file error:', error.message);
      return { success: false, error: error.message };
    }
  },

  /**
   * List files in bucket
   * @param {string} bucket - Bucket name
   * @param {string} path - Folder path (optional)
   * @returns {Promise}
   */
  async listFiles(bucket, path = '') {
    try {
      const { data, error } = await supabase.storage
        .from(bucket)
        .list(path, {
          limit: 100,
          offset: 0,
          sortBy: {
            column: 'name',
            order: 'asc',
          },
        });

      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('List files error:', error.message);
      return { success: false, error: error.message };
    }
  },

  /**
   * Upload report PDF
   * @param {string} userId - User ID
   * @param {Blob} pdfBlob - PDF blob
   * @param {string} reportType - Type of report (health_summary, medication, etc.)
   * @returns {Promise}
   */
  async uploadReport(userId, pdfBlob, reportType = 'health_summary') {
    try {
      const timestamp = new Date().getTime();
      const path = `${userId}/${reportType}_${timestamp}.pdf`;

      const { data, error } = await supabase.storage
        .from('reports')
        .upload(path, pdfBlob, {
          contentType: 'application/pdf',
          cacheControl: '3600',
        });

      if (error) throw error;

      const publicUrl = this.getPublicUrl('reports', path);
      return { success: true, data, publicUrl };
    } catch (error) {
      console.error('Upload report error:', error.message);
      return { success: false, error: error.message };
    }
  },

  /**
   * Upload profile avatar
   * @param {string} userId - User ID
   * @param {File} imageFile - Image file
   * @returns {Promise}
   */
  async uploadAvatar(userId, imageFile) {
    try {
      const ext = imageFile.name.split('.').pop();
      const path = `${userId}/avatar.${ext}`;

      const { data, error } = await supabase.storage
        .from('avatars')
        .upload(path, imageFile, {
          cacheControl: '3600',
          upsert: true,
        });

      if (error) throw error;

      const publicUrl = this.getPublicUrl('avatars', path);
      return { success: true, data, publicUrl };
    } catch (error) {
      console.error('Upload avatar error:', error.message);
      return { success: false, error: error.message };
    }
  },
};
