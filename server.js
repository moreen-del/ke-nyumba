require('dotenv').config();
const express = require('express');
const path = require('path');
const fs = require('fs').promises;
const cors = require('cors');
const cron = require('node-cron');
const { useSupabase, deleteListingsByStatus } = require('./supabase');

const authRoutes = require('./routes/auth');
const listingsRoutes = require('./routes/listings');
const adminRoutes = require('./routes/admin');
const mpesaRoutes = require('./routes/mpesa');
const bookingsRoutes = require('./routes/bookings');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.resolve(__dirname, process.env.DATA_FILE || 'data.json');

const store = {
  postedProperties: [],
  pendingProperties: [],
  bookings: []
};

async function loadData() {
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    store.postedProperties = Array.isArray(parsed.postedProperties) ? parsed.postedProperties : [];
    store.pendingProperties = Array.isArray(parsed.pendingProperties) ? parsed.pendingProperties : [];
    store.bookings = Array.isArray(parsed.bookings) ? parsed.bookings : [];
  } catch (error) {
    if (error.code === 'ENOENT') {
      await saveData();
      return;
    }
    console.error('Unable to load data file:', error);
  }
}

async function saveData() {
  try {
    await fs.writeFile(DATA_FILE, JSON.stringify(store, null, 2), 'utf8');
  } catch (error) {
    console.error('Unable to save data file:', error);
  }
}

function cleanupOldListings() {
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  store.postedProperties = store.postedProperties.filter(listing => {
    const createdAt = new Date(listing.createdAt);
    return createdAt >= thirtyDaysAgo;
  });

  console.log('Cleaned up old listings');
  saveData();
}

async function cleanupRentedListings() {
  if (useSupabase) {
    try {
      const deleted = await deleteListingsByStatus('rented');
      console.log('Deleted rented listings from Supabase', deleted?.length || 0);
    } catch (error) {
      console.error('Supabase rented cleanup failed:', error);
    }
  }

  store.postedProperties = (store.postedProperties || []).filter(listing => listing.status !== 'rented');
  console.log('Removed rented listings from local store');
  await saveData();
}

app.use(cors());
app.use(express.json({ limit: '20mb' }));
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/auth', authRoutes);
app.use('/api/listings', listingsRoutes(store, saveData));
app.use('/api/admin', adminRoutes(store, saveData));
app.use('/api/mpesa', mpesaRoutes);
app.use('/api/bookings', bookingsRoutes(store, saveData));

app.get('/api/status', (req, res) => {
  res.json({ success: true, uptime: process.uptime() });
});

app.use((req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ success: false, message: 'API endpoint not found.' });
  }
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

loadData().then(() => {
  // Schedule cleanup of old listings and rented listings daily at midnight
  cron.schedule('0 0 * * *', async () => {
    cleanupOldListings();
    await cleanupRentedListings();
  });

  app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}).catch((error) => {
  console.error('Failed to start server:', error);
});
