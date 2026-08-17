const { query } = require('../config/database');

exports.getAllBikes = async (req, res) => {
  try {
    const result = await query(
      'SELECT id, name, category, purpose, frame_geometry, created_at FROM bikes WHERE user_id = $1 ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error('GetAllBikes error:', err);
    res.status(500).json({ message: 'Gagal mengambil daftar sepeda' });
  }
};

exports.getBikeById = async (req, res) => {
  try {
    const result = await query(
      'SELECT id, name, category, purpose, frame_geometry, created_at FROM bikes WHERE id = $1 AND user_id = $2',
      [req.params.id, req.user.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Sepeda tidak ditemukan' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error('GetBike error:', err);
    res.status(500).json({ message: 'Gagal mengambil data sepeda' });
  }
};

exports.createBike = async (req, res) => {
  try {
    const { name, category, purpose, frame_geometry } = req.body;

    const countResult = await query(
      'SELECT COUNT(*) FROM bikes WHERE user_id = $1',
      [req.user.id]
    );
    const bikeCount = parseInt(countResult.rows[0].count);

    if (bikeCount >= 10) {
      return res.status(400).json({
        message: 'Maksimal 10 sepeda per pengguna'
      });
    }

    const result = await query(
      'INSERT INTO bikes (user_id, name, category, purpose, frame_geometry) VALUES ($1, $2, $3, $4, $5) RETURNING id, name, category, purpose, frame_geometry, created_at',
      [req.user.id, name || 'Sepeda Baru', category || 'road', purpose || 'performance', frame_geometry || {}]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('CreateBike error:', err);
    res.status(500).json({ message: 'Gagal menambahkan sepeda' });
  }
};

exports.updateBike = async (req, res) => {
  try {
    const { name, category, purpose, frame_geometry } = req.body;

    const result = await query(
      'UPDATE bikes SET name = $1, category = $2, purpose = $3, frame_geometry = $4 WHERE id = $5 AND user_id = $6 RETURNING id, name, category, purpose, frame_geometry, created_at',
      [name, category, purpose, frame_geometry, req.params.id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Sepeda tidak ditemukan' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error('UpdateBike error:', err);
    res.status(500).json({ message: 'Gagal memperbarui sepeda' });
  }
};

exports.deleteBike = async (req, res) => {
  try {
    const result = await query(
      'DELETE FROM bikes WHERE id = $1 AND user_id = $2 RETURNING id',
      [req.params.id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Sepeda tidak ditemukan' });
    }

    res.json({ message: 'Sepeda berhasil dihapus' });
  } catch (err) {
    console.error('DeleteBike error:', err);
    res.status(500).json({ message: 'Gagal menghapus sepeda' });
  }
};