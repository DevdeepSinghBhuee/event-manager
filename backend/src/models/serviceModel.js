const db = require('../config/db');

const Service = {
  create: async (vendorId, title, description, price, category) => {
    const { rows } = await db.query(
      `INSERT INTO services (vendor_id, title, description, price, category)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [vendorId, title, description, price, category]
    );
    return rows[0];
  },

  findByVendor: async (vendorId) => {
    const { rows } = await db.query(
      `SELECT * FROM services WHERE vendor_id = $1 ORDER BY created_at DESC`,
      [vendorId]
    );
    return rows;
  },

  findById: async (id) => {
    const { rows } = await db.query(
      `SELECT * FROM services WHERE id = $1`,
      [id]
    );
    return rows[0];
  },

  findAll: async () => {
    const { rows } = await db.query(
      `SELECT * FROM services ORDER BY created_at DESC`
    );
    return rows;
  },

  update: async (id, { title, description, price, category }) => {
    const { rows } = await db.query(
      `UPDATE services
       SET title = COALESCE($1, title),
           description = COALESCE($2, description),
           price = COALESCE($3, price),
           category = COALESCE($4, category)
       WHERE id = $5 RETURNING *`,
      [title, description, price, category, id]
    );
    return rows[0];
  },

  delete: async (id) => {
    const { rows } = await db.query(
      `DELETE FROM services WHERE id = $1 RETURNING *`,
      [id]
    );
    return rows[0];
  },
};

module.exports = Service;