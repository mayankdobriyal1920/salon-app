# SalonStudio Review and Confirm Booking

Run npm ci and npm run dev with Node 22.12 or later. Run npm run build for the Vite bundle.

The preview opens with a sample appointment at Studio Noir tomorrow at 10 AM IST. Use Change to select another time. Use Edit services to change the selection, then go back to Explore to browse other salons. Tap the location to switch areas. Kalyani Nagar shows two sample salons. Baner demonstrates an empty radius. Browser location requires permission and typically HTTPS or localhost. Selected coordinates stay in memory. The profile menu includes logout to try login or signup, followed by verification with demo code 123456 and location selection.

Explore.jsx uses sample neighbourhood centres and fictional salon coordinates. It calculates straight-line distance and filters at 2 km before rounding. Search matches names, addresses and services. From prices reflect matching services. Favourites last for this session. All ratings, opening slots and prices are illustrative. Times are static demo labels, not live availability.

SalonDetails.jsx receives salon and services from Explore.jsx. Selections persist across category filters. See availability opens DateTime.jsx with the selected services. The picker shows 14 days in Asia/Kolkata and 30-minute start intervals from 10 AM. It excludes past times, conflicts with sample reservations and appointments ending after 8 PM. Review booking opens ReviewBooking.jsx. The preview assumes payment at the salon. Confirm booking saves a simulated appointment in memory and removes overlapping times. Explore → Bookings shows the entry until logout or reload. No reservation, payment or message is sent. For production, connect onConfirm to an authenticated booking service with server-side availability checks and idempotency. Replace preview data and simulated identity flows before deployment.

The original logo was provided by the project owner. Photos are illustrative.
- hair.jpg https://images.unsplash.com/photo-1522337360788-8b13dee7a37e
- one.jpg https://images.unsplash.com/photo-1600948836101-f9ffda59d250
- two.jpg https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f
- three.jpg https://images.unsplash.com/photo-1585747860715-2ba37e788b70
