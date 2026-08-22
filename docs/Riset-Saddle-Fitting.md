# 🚲 Ilmu Saddle Fitting — Hasil Riset

**Tanggal:** 23 Agustus 2026
**Sumber:** Cycling Weekly (metode Holmes), PubMed (studi kinematika lutut 2020), wikiHow ID, SewaSepedaJakarta
**Relevansi:** Bisa langsung dipakai untuk memperkaya logika rekomendasi di aplikasi bikeFitting

---

## 1. Prinsip Dasar

Sadel adalah titik tumpu utama tubuh saat bersepeda: **30–40% berat badan bertumpu di sana**. Beban harus jatuh pada **tulang duduk (sit bones)**, bukan jaringan lunak selangkangan. Sadel salah setel → efek domino: mati rasa, nyeri lutut, sakit pinggang, kayuhan tidak efisien.

## 2. Urutan Pengerjaan yang Benar

```
1. Lebar sadel  →  2. Tinggi sadel  →  3. Tilt/kemiringan  →  4. Fore-aft  →  5. Test ride
```
> Tinggi dulu, baru fore-aft — karena mengubah tinggi ikut menggeser posisi lutut horizontal.

---

## 3. Lebar Sadel (Sit Bone Width)

Cara ukur rumahan: duduk di karton/styrofoam di kursi datar, ukur jarak pusat dua cekungan bekas duduk, **tambahkan 20–30 mm**.

| Sit bone | Lebar sadel ideal |
|---|---|
| 100–110 mm | 130–140 mm |
| 110–120 mm | 140–150 mm |
| 120–130 mm | 150–160 mm |

Mitos yang diluruskan: sadel lebar/empuk ≠ otomatis nyaman. Yang penting tumpuan ada di tulang duduk.

## 4. Tinggi Sadel ⭐ (bagian terpenting)

### Metode perhitungan awal
| Metode | Rumus | Catatan |
|---|---|---|
| **LeMond** | inseam × **0,883** = tinggi sadel dari center bottom bracket ke atas sadel (BB-to-saddle) | klasik & populer |
| **Hosker/WikiHow (1,09)** | inseam × 1,09 = jarak atas sadel ke poros pedal | varian serupa |
| **Holmes (goniometer)** | atur hingga sudut lutut pas | paling ilmiah |

### Target sudut lutut (temuan riset terkuat) 🎯
- **Statis** (pedal di posisi terbawah, tidak mengayuh): lutut menekuk **25°–35°**
- **Dinamis** (saat benar-benar mengayuh, dari video): **33°–43°**, sweet spot ≈ **38°** (studi kinematika, PubMed 2020)
- Studi juga menunjukkan 25° statis → anaerobic power & aerobic efficiency lebih baik dibanding 35°

### Gejala diagnosa cepat
| Gejala | Artinya |
|---|---|
| Nyeri **belakang** lutut / pinggul bergoyang saat kayuh | Sadel **terlalu TINGGI** |
| Nyeri **depan** lutut / cepat lelah | Sadel **terlalu RENDAH** |
| Mati rasa selangkangan | Lebar/tilt salah |

### Aturan penyesuaian
- Ubah **kecil-kecil: ±2 mm sekali adjust**, lalu test ride pendek
- Ukur pakai sepatu + pedal yang biasa dipakai (cleat mempengaruhi)
- Jangan melewati garis minimum insert seatpost

## 5. Kemiringan (Tilt)

- Default: sadel **datar/sejajar lantai** (cek dengan waterpas/spirit level)
- Toleransi maksimal **±3°**
- Umumnya: wanita sedikit turun (hidung sadel ke bawah), pria datar atau sedikit naik
- Tilt terlalu miring ke bawah → beban berpindah ke tangan/lutut; terlalu naik → tekanan selangkangan

## 6. Posisi Fore-Aft (Maju-Mundur)

Metode standar: **KOPS (Knee Over Pedal Spindle)**
1. Pedal di posisi jam 3 (horizontal ke depan)
2. Tarik garis lurus (plumb line / benang berbobot) dari **tepi depan lutut** ke bawah
3. Garis harus **melalui poros tengah pedal**

Interpretasi:
- Lutut terlalu maju → geser sadel mundur
- Lutut di belakang poros → geser maju
- Fore-aft menentukan postur punggung, beban lengan, dan transfer power

Catatan kritik modern: KOPS adalah patokan kasar — fitter profesional kini lebih melihat keseimbangan keseluruhan (center of mass), tapi KOPS tetap titik mulai terbaik untuk DIY.

## 7. Validasi Akhir: Test Ride

1. Gowes **10–20 km** (rasa statis ≠ rasa saat mengayuh)
2. Catat keluhan: tekanan sit bones? tangan kebas? pinggang pegal?
3. Ulangi penyesuaian ±2mm sampai pas — fitting profesional pun iteratif

---

## 8. Ringkasan Angka Emas 📌

| Parameter | Nilai |
|---|---|
| Tinggi sadel (awal) | inseam × 0,883 |
| Sudut lutut statis (pedal terbawah) | 25°–35° |
| Sudut lutut dinamis (video, pedal BDC) | 33°–43° (ideal ~38°) |
| Tilt sadel | 0° (datar), toleransi ±3° |
| KOPS | tepi depan lutut ⊥ poros pedal (jam 3) |
| Langkah penyesuaian | ±2 mm per kali, test ride antar ubah |
| Lebar sadel | sit bone + 20–30 mm |

## 9. Relevansi untuk Aplikasi bikeFitting

Perbandingan dengan kode aplikasi (`PoseAnalyzer.jsx` DEFAULT_RANGES):
| Sudut di aplikasi | Range app | Hasil riset ini | Catatan |
|---|---|---|---|
| knee | 145°–150° | setara tekukan 30°–35° | ✅ konsisten Holmes (180−150=30) |
| hip | 85°–95° | wajar | — |
| shoulder/arm | 65°–80° / 150°–170° | wajar | — |

**Peluang improvement:** tambahkan mode *dynamic* (target 33°–43° via video/live pose — aplikasi sudah punya LivePoseOverlay!), personalisasi LeMond dari input inseam rider, dan aturan diagnosa "nyeri belakang lutut = sadel tinggi" di `painRecommendations.js`.
