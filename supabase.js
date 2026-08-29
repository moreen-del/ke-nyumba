const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;
const useSupabase = Boolean(SUPABASE_URL && SUPABASE_KEY);

const supabase = useSupabase
  ? createClient(SUPABASE_URL, SUPABASE_KEY)
  : null;

const normalizeListing = (row) => ({
  id: String(row.id),
  landlordName: row.landlord_name,
  landlordPhone: row.landlord_phone,
  title: row.title,
  category: row.category,
  price: Number(row.price || 0),
  area: row.area,
  description: row.description,
  images: Array.isArray(row.images) ? row.images : [],
  status: row.status,
  createdAt: row.created_at
});

const normalizeBooking = (row) => ({
  id: String(row.id),
  listingId: String(row.listing_id),
  userId: row.user_id,
  startDate: row.start_date,
  endDate: row.end_date,
  status: row.status
});

async function fetchLiveListings() {
  if (!useSupabase) return [];
  const { data, error } = await supabase
    .from('listings')
    .select('*')
    .eq('status', 'live')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data.map(normalizeListing);
}

async function fetchPendingListings() {
  if (!useSupabase) return [];
  const { data, error } = await supabase
    .from('listings')
    .select('*')
    .eq('status', 'pending')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data.map(normalizeListing);
}

async function fetchListingById(listingId) {
  if (!useSupabase) return null;
  const { data, error } = await supabase
    .from('listings')
    .select('*')
    .eq('id', listingId)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data ? normalizeListing(data) : null;
}

async function insertListing(listing) {
  if (!useSupabase) return null;
  const { data, error } = await supabase
    .from('listings')
    .insert([{
      id: listing.id,
      landlord_name: listing.landlordName,
      landlord_phone: listing.landlordPhone,
      title: listing.title,
      category: listing.category,
      price: listing.price,
      area: listing.area,
      description: listing.description,
      images: listing.images,
      status: listing.status,
      created_at: listing.createdAt
    }]);

  if (error) throw error;
  return normalizeListing(data[0]);
}

async function updateListingStatus(listingId, status) {
  if (!useSupabase) return null;
  const { data, error } = await supabase
    .from('listings')
    .update({ status })
    .eq('id', listingId)
    .select()
    .single();

  if (error) throw error;
  return normalizeListing(data);
}

async function deletePendingListing(listingId) {
  if (!useSupabase) return null;
  const { data, error } = await supabase
    .from('listings')
    .delete()
    .eq('id', listingId)
    .eq('status', 'pending');

  if (error) throw error;
  return data;
}

async function deleteListing(listingId) {
  if (!useSupabase) return null;
  const { data, error } = await supabase
    .from('listings')
    .delete()
    .eq('id', listingId);

  if (error) throw error;
  return data;
}

async function deleteListingsByStatus(status) {
  if (!useSupabase) return null;
  const { data, error } = await supabase
    .from('listings')
    .delete()
    .eq('status', status);

  if (error) throw error;
  return data;
}

async function fetchBookings() {
  if (!useSupabase) return [];
  const { data, error } = await supabase
    .from('bookings')
    .select('*')
    .order('id', { ascending: false });

  if (error) throw error;
  return data.map(normalizeBooking);
}

async function insertBooking(booking) {
  if (!useSupabase) return null;
  const { data, error } = await supabase
    .from('bookings')
    .insert([{
      id: booking.id,
      listing_id: booking.listingId,
      user_id: booking.userId,
      start_date: booking.startDate,
      end_date: booking.endDate,
      status: booking.status
    }])
    .select()
    .single();

  if (error) throw error;
  return normalizeBooking(data);
}

async function fetchBookingById(bookingId) {
  if (!useSupabase) return null;
  const { data, error } = await supabase
    .from('bookings')
    .select('*')
    .eq('id', bookingId)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data ? normalizeBooking(data) : null;
}

async function updateBookingStatus(bookingId, status) {
  if (!useSupabase) return null;
  const { data, error } = await supabase
    .from('bookings')
    .update({ status })
    .eq('id', bookingId)
    .select()
    .single();

  if (error) throw error;
  return normalizeBooking(data);
}

module.exports = {
  useSupabase,
  supabase,
  fetchLiveListings,
  fetchPendingListings,
  fetchListingById,
  insertListing,
  updateListingStatus,
  deletePendingListing,
  fetchBookings,
  fetchBookingById,
  insertBooking,
  updateBookingStatus,
  deleteListing,
  deleteListingsByStatus
};
