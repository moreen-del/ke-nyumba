# KE NYUMBA Backend Scaffold

This project is now organized as a backend-first Node.js app with a static frontend served from `public/`.

## Project structure

kenyumba-backend/
├── .env
├── package.json
├── server.js
├── models/
│   ├── User.js
│   ├── Listing.js
│   └── Booking.js
├── routes/
│   ├── auth.js
│   ├── listings.js
│   ├── admin.js
│   └── mpesa.js
├── middleware/
│   ├── auth.js
│   └── upload.js
└── public/
    ├── index.html
    └── main.js

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the server:
   ```bash
   npm start
   ```

3. Open `http://localhost:3000` in your browser.

## Admin login

- Username: `landlord`
- Password: `MISHTECH1`

## Supabase integration

1. Create a Supabase project and add tables:
   - `listings` with columns: `id`, `landlord_name`, `landlord_phone`, `title`, `category`, `price`, `area`, `description`, `images`, `status`, `created_at`
   - `bookings` with columns: `id`, `listing_id`, `user_id`, `start_date`, `end_date`, `status`
2. Add your Supabase credentials to `.env` or use `.env.example`.
3. `npm install` then `npm start`.

## Notes

- `public/index.html` and `public/main.js` now live inside `public/`.
- The backend route files are in `routes/` and the models are in `models/`.
- `middleware/auth.js` protects admin routes.
- `routes/mpesa.js` includes a stub payment endpoint for later real integration.
