const { query } = require('../config/database');

exports.saveFitResult = async (req, res) => {
  try {
    const { bike_id, riderData, analysisResults, angles, recommendations, imageUrls } = req.body;

    const result = await query(
      'INSERT INTO fit_results (user_id, bike_id, rider_data, analysis_results, angles, recommendations, image_urls) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id, bike_id, created_at',
      [
        req.user.id,
        bike_id || null,
        JSON.stringify(riderData || {}),
        JSON.stringify(analysisResults || {}),
        JSON.stringify(angles || {}),
        JSON.stringify(recommendations || []),
        JSON.stringify(imageUrls || [])
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('SaveFitResult error:', err);
    res.status(500).json({ message: 'Gagal menyimpan hasil analisis' });
  }
};

exports.getAllFitHistory = async (req, res) => {
  try {
    const result = await query(
      'SELECT id, bike_id, rider_data, analysis_results, angles, recommendations, image_urls, created_at FROM fit_results WHERE user_id = $1 ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error('GetAllFitHistory error:', err);
    res.status(500).json({ message: 'Gagal mengambil riwayat' });
  }
};

exports.getFitHistoryByBike = async (req, res) => {
  try {
    const result = await query(
      'SELECT id, bike_id, rider_data, analysis_results, angles, recommendations, image_urls, created_at FROM fit_results WHERE user_id = $1 AND bike_id = $2 ORDER BY created_at DESC',
      [req.user.id, req.params.bikeId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error('GetFitHistoryByBike error:', err);
    res.status(500).json({ message: 'Gagal mengambil riwayat' });
  }
};

exports.getFitHistoryDetail = async (req, res) => {
  try {
    const result = await query(
      'SELECT id, bike_id, rider_data, analysis_results, angles, recommendations, image_urls, created_at FROM fit_results WHERE id = $1 AND user_id = $2',
      [req.params.id, req.user.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Riwayat tidak ditemukan' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error('GetFitHistoryDetail error:', err);
    res.status(500).json({ message: 'Gagal mengambil detail riwayat' });
  }
};

exports.deleteFitResult = async (req, res) => {
  try {
    const result = await query(
      'DELETE FROM fit_results WHERE id = $1 AND user_id = $2 RETURNING id',
      [req.params.id, req.user.id]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Riwayat tidak ditemukan' });
    }
    res.json({ message: 'Riwayat berhasil dihapus' });
  } catch (err) {
    console.error('DeleteFitResult error:', err);
    res.status(500).json({ message: 'Gagal menghapus riwayat' });
  }
};
