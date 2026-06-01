require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('./db');

const seed = async () => {
  console.log('🌱 Starting seed...');

  try {
    // ─────────────────────────────────────────
    // CLEAN UP EXISTING DATA (order matters due to foreign keys)
    // ─────────────────────────────────────────
    console.log('🧹 Cleaning existing data...');
    await db.query(`DELETE FROM payments`);
    await db.query(`DELETE FROM reviews`);
    await db.query(`DELETE FROM notifications`);
    await db.query(`DELETE FROM bookings`);
    await db.query(`DELETE FROM event_invitations`);
    await db.query(`DELETE FROM events`);
    await db.query(`DELETE FROM services`);
    await db.query(`DELETE FROM vendor_profiles`);
    await db.query(`DELETE FROM users`);

    // ─────────────────────────────────────────
    // USERS
    // ─────────────────────────────────────────
    console.log('👤 Creating users...');
    const hashedPassword = await bcrypt.hash('password123', 10);

    const customerResult = await db.query(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      ['Alice Customer', 'customer@test.com', hashedPassword, 'customer']
    );
    const customer = customerResult.rows[0];

    const vendorResult = await db.query(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      ['Bob Vendor', 'vendor@test.com', hashedPassword, 'vendor']
    );
    const vendor = vendorResult.rows[0];

    const adminResult = await db.query(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      ['Super Admin', 'admin@test.com', hashedPassword, 'admin']
    );
    const admin = adminResult.rows[0];

    // ─────────────────────────────────────────
    // VENDOR PROFILES & SERVICES
    // ─────────────────────────────────────────
    console.log('🏪 Creating vendor profiles and services...');

    // Bob Vendor (original)
    await db.query(
      `INSERT INTO vendor_profiles (user_id, bio, category, location)
       VALUES ($1, $2, $3, $4)`,
      [vendor.id, 'Professional photographer with 10 years of experience', 'photography', 'Delhi']
    );

    const service1Result = await db.query(
      `INSERT INTO services (vendor_id, title, description, price, category)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [vendor.id, 'Wedding Photography', 'Full day wedding photography with edited photos delivered within 2 weeks', 25000, 'photography']
    );
    const service1 = service1Result.rows[0];

    const service2Result = await db.query(
      `INSERT INTO services (vendor_id, title, description, price, category)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [vendor.id, 'Birthday Party Photography', '4 hour photography session for birthday parties', 8000, 'photography']
    );
    const service2 = service2Result.rows[0];

    // Extra vendors
    const extraVendors = [
      {
        user: ['Priya Sharma', 'priya@test.com', hashedPassword, 'vendor'],
        profile: ['Award-winning wedding photographer with 8 years of experience capturing timeless moments', 'photography', 'Mumbai'],
        services: [
          ['Full Day Wedding Photography', 'Unlimited shots, 300+ edited photos, drone coverage included', 35000, 'photography'],
          ['Pre-Wedding Shoot', '3-hour outdoor shoot at a location of your choice', 12000, 'photography'],
        ],
      },
      {
        user: ['Rajesh Caterers', 'rajesh@test.com', hashedPassword, 'vendor'],
        profile: ['Specializing in traditional Indian cuisine and fusion menus for weddings and corporate events', 'catering', 'Delhi'],
        services: [
          ['Wedding Buffet Package', 'Multi-cuisine buffet for 200+ guests with live counters', 150000, 'catering'],
          ['Birthday Party Catering', 'Finger foods, main course and desserts for up to 50 guests', 25000, 'catering'],
        ],
      },
      {
        user: ['Gourmet Bites', 'gourmet@test.com', hashedPassword, 'vendor'],
        profile: ['Premium catering with multicuisine options, live stations and professional service staff', 'catering', 'Bangalore'],
        services: [
          ['Premium Corporate Catering', 'Continental and Indian spread for corporate events up to 100 pax', 45000, 'catering'],
          ['House Party Package', 'Casual buffet setup with dessert counter for 30–80 guests', 18000, 'catering'],
        ],
      },
      {
        user: ['Melody Masters', 'melody@test.com', hashedPassword, 'vendor'],
        profile: ['Live band and DJ services for all occasions — from intimate gatherings to grand celebrations', 'music', 'Bangalore'],
        services: [
          ['Live Band Performance', '4-hour live performance with a 6-piece band, all genres', 45000, 'music'],
          ['Acoustic Evening Setup', '2-hour acoustic duo for intimate dinners and private parties', 15000, 'music'],
        ],
      },
      {
        user: ['Neon Lights DJ', 'neon@test.com', hashedPassword, 'vendor'],
        profile: ['Top DJ with 12 years of experience in Bollywood, EDM and fusion sets', 'music', 'Delhi'],
        services: [
          ['DJ Night Package', '6-hour DJ set with premium sound system and LED lighting rig', 30000, 'music'],
          ['Sangeet Night DJ', 'Curated Bollywood and Punjabi playlist for your sangeet ceremony', 20000, 'music'],
        ],
      },
      {
        user: ['Dream Decorators', 'dream@test.com', hashedPassword, 'vendor'],
        profile: ['Transforming venues into breathtaking spaces with floral arrangements and lighting design', 'decoration', 'Hyderabad'],
        services: [
          ['Wedding Stage Decoration', 'Floral mandap, stage backdrop, and full aisle decoration', 60000, 'decoration'],
          ['Balloon & Floral Package', 'Balloon arches, table centerpieces and photo booth setup', 15000, 'decoration'],
        ],
      },
      {
        user: ['Floral Fantasy', 'floral@test.com', hashedPassword, 'vendor'],
        profile: ['Exotic floral decorations and centerpieces sourced fresh daily for your special event', 'decoration', 'Mumbai'],
        services: [
          ['Full Venue Floral Decor', 'Head table, entrance, and guest table floral arrangements', 40000, 'decoration'],
          ['Bridal Bouquet & Accessories', 'Custom bridal bouquet, boutonniere and floral hair accessories', 8000, 'decoration'],
        ],
      },
      {
        user: ['Royal Palace Venue', 'royal@test.com', hashedPassword, 'vendor'],
        profile: ['5-star banquet hall with capacity for 2000 guests, featuring state-of-the-art amenities', 'venue', 'Chennai'],
        services: [
          ['Grand Banquet Hall (Full Day)', '5000 sq ft hall with AV setup, parking, and commercial kitchen access', 250000, 'venue'],
          ['Outdoor Lawn (Evening Slot)', 'Lush garden venue for up to 500 guests with ambient lighting', 100000, 'venue'],
        ],
      },
      {
        user: ['Cinepix Studios', 'cinepix@test.com', hashedPassword, 'vendor'],
        profile: ['Cinematic wedding films and event videography with drone footage and 4K production', 'videography', 'Pune'],
        services: [
          ['Cinematic Wedding Film', 'Full day 4K coverage, drone shots, same-day highlight reel', 40000, 'videography'],
          ['Event Highlight Video', '2-minute highlight reel with professional colour grading', 10000, 'videography'],
        ],
      },
    ];

    for (const v of extraVendors) {
      const uRes = await db.query(
        `INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, $4) RETURNING *`,
        v.user
      );
      const uid = uRes.rows[0].id;
      await db.query(
        `INSERT INTO vendor_profiles (user_id, bio, category, location) VALUES ($1, $2, $3, $4)`,
        [uid, ...v.profile]
      );
      for (const svc of v.services) {
        await db.query(
          `INSERT INTO services (vendor_id, title, description, price, category) VALUES ($1, $2, $3, $4, $5)`,
          [uid, ...svc]
        );
      }
    }

    // ─────────────────────────────────────────
    // EVENTS
    // ─────────────────────────────────────────
    console.log('🎉 Creating events...');
    const event1Result = await db.query(
      `INSERT INTO events (customer_id, title, description, date, location, budget, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [
        customer.id,
        'Alice & John Wedding',
        'A grand wedding celebration',
        '2026-10-20',
        'Mumbai',
        200000,
        'planned',
      ]
    );
    const event1 = event1Result.rows[0];

    const event2Result = await db.query(
      `INSERT INTO events (customer_id, title, description, date, location, budget, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [
        customer.id,
        'Alice Birthday Bash',
        'My 30th birthday party',
        '2026-09-05',
        'Delhi',
        50000,
        'planned',
      ]
    );
    const event2 = event2Result.rows[0];

    // ─────────────────────────────────────────
    // INVITATIONS
    // ─────────────────────────────────────────
    console.log('💌 Creating invitations...');
    await db.query(
      `INSERT INTO event_invitations (event_id, vendor_id, status)
       VALUES ($1, $2, $3)`,
      [event1.id, vendor.id, 'accepted']
    );

    // ─────────────────────────────────────────
    // BOOKINGS
    // ─────────────────────────────────────────
    console.log('📋 Creating bookings...');

    // Booking 1 — PENDING (can be confirmed via Postman)
    const booking1Result = await db.query(
      `INSERT INTO bookings (event_id, service_id, customer_id, vendor_id, booked_date, status)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [event1.id, service1.id, customer.id, vendor.id, '2026-10-20', 'pending']
    );
    const booking1 = booking1Result.rows[0];

    // Booking 2 — CONFIRMED (ready for payment)
    const booking2Result = await db.query(
      `INSERT INTO bookings (event_id, service_id, customer_id, vendor_id, booked_date, status)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [event2.id, service2.id, customer.id, vendor.id, '2026-09-05', 'confirmed']
    );
    const booking2 = booking2Result.rows[0];

    // Booking 3 — COMPLETED with full payment
    const booking3Result = await db.query(
      `INSERT INTO bookings (event_id, service_id, customer_id, vendor_id, booked_date, status)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [event2.id, service2.id, customer.id, vendor.id, '2026-08-01', 'completed']
    );
    const booking3 = booking3Result.rows[0];

    // ─────────────────────────────────────────
    // PAYMENTS
    // ─────────────────────────────────────────
    console.log('💳 Creating payments...');

    // Payment for booking 2 — PARTIAL
    await db.query(
      `INSERT INTO payments (booking_id, amount, status, transaction_ref)
       VALUES ($1, $2, $3, $4)`,
      [booking2.id, 4000, 'partial', 'TXN-SEED-001']
    );

    // Payment for booking 3 — COMPLETED
    await db.query(
      `INSERT INTO payments (booking_id, amount, status, transaction_ref)
       VALUES ($1, $2, $3, $4)`,
      [booking3.id, 8000, 'completed', 'TXN-SEED-002']
    );

    // ─────────────────────────────────────────
    // SUMMARY
    // ─────────────────────────────────────────
    console.log('\n✅ Seed completed successfully!\n');
    console.log('═══════════════════════════════════════');
    console.log('🔐 LOGIN CREDENTIALS (all use password123)');
    console.log('═══════════════════════════════════════');
    console.log(`👤 Customer  → customer@test.com`);
    console.log(`🏪 Vendor    → vendor@test.com`);
    console.log(`🛡️  Admin     → admin@test.com`);
    console.log('═══════════════════════════════════════');
    console.log('📦 CREATED DATA');
    console.log('═══════════════════════════════════════');
    console.log(`👤 Customer ID  : ${customer.id}`);
    console.log(`🏪 Vendor ID    : ${vendor.id}`);
    console.log(`🛡️  Admin ID     : ${admin.id}`);
    console.log(`🎉 Event 1 ID   : ${event1.id}  (Wedding)`);
    console.log(`🎉 Event 2 ID   : ${event2.id}  (Birthday)`);
    console.log(`🛠️  Service 1 ID : ${service1.id} (Wedding Photo - ₹25000)`);
    console.log(`🛠️  Service 2 ID : ${service2.id} (Birthday Photo - ₹8000)`);
    console.log(`📋 Booking 1 ID : ${booking1.id} (PENDING  - Wedding Photo)`);
    console.log(`📋 Booking 2 ID : ${booking2.id} (CONFIRMED - Birthday Photo, partial payment ₹4000)`);
    console.log(`📋 Booking 3 ID : ${booking3.id} (COMPLETED - Birthday Photo, fully paid ₹8000)`);
    console.log('═══════════════════════════════════════\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  }
};

seed();