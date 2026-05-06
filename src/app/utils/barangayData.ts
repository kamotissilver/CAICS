// Barangay data management
import { supabase } from './supabase/client';
import type { Barangay } from '../types/database';

// Cache for barangays
let barangayCache: Barangay[] | null = null;

// Fetch barangays from Supabase
export const getBarangays = async (): Promise<Barangay[]> => {
  // Return cache if available
  if (barangayCache) {
    return barangayCache;
  }

  const { data, error } = await supabase
    .from('barangays')
    .select('*')
    .order('barangay_id');

  if (error) {
    console.error('Error fetching barangays:', error);
    return [];
  }

  barangayCache = data || [];
  return barangayCache;
};

// Synchronous version for backward compatibility (returns cached data)
export const getBarangaysSync = (): Barangay[] => {
  return barangayCache || [];
};

export const getBarangayById = async (id: number): Promise<Barangay | null> => {
  const barangays = await getBarangays();
  return barangays.find(b => b.barangay_id === id) || null;
};
