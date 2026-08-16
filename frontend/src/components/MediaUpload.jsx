import { useState, useRef } from 'react';
import { Upload, Video, Image, X, CheckCircle } from 'lucide-react';

export default function MediaUpload({ data, onChange }) {
  const [preview, setPreview] = useState(null);
  const [mediaType, setMediaType] = useState(null);
  const fileInputRef = useRef(null);

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const isVideo = file.type.startsWith('video/');
    const isImage = file.type.startsWith('image/');

    if (!isVideo && !isImage) {
      alert('Hanya file video atau gambar yang diterima');
      return;
    }

    setMediaType(isVideo ? 'video' : 'image');

    const reader = new FileReader();
    reader.onload = (event) => {
      setPreview(event.target.result);
      onChange({
        ...data,
        file: file,
        preview: event.target.result,
        type: isVideo ? 'video' : 'image',
        name: file.name,
      });
    };
    reader.readAsDataURL(file);
  };

  const handleRemove = () => {
    setPreview(null);
    setMediaType(null);
    onChange({
      ...data,
      file: null,
      preview: null,
      type: null,
      name: null,
    });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
      const event = { target: { files: [file] } };
      handleFileSelect(event);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
        <span className="text-3xl">📹</span> Upload Video/Gambar
      </h2>

      {/* Guidelines */}
      <div className="mb-6 p-4 bg-blue-50 rounded-lg">
        <h3 className="font-semibold text-blue-800 mb-2">📋 Panduan Rekam</h3>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>• <strong>Sudut:</strong> Side-view (tepat 90° dari pengendara)</li>
          <li>• <strong>Pencahayaan:</strong> Cukup terang, tidak backlight</li>
          <li>• <strong>Posisi:</strong> Seluruh tubuh terlihat (kepala sampai kaki)</li>
          <li>• <strong>Gerakan:</strong> Kayuh sepeda atau posisi statis</li>
          <li>• <strong>Resolusi:</strong> Minimal 720p untuk akurasi optimal</li>
        </ul>
      </div>

      {/* Upload Area */}
      {!preview ? (
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-gray-300 rounded-xl p-12 text-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition"
        >
          <Upload className="w-16 h-16 mx-auto text-gray-400 mb-4" />
          <p className="text-lg font-medium text-gray-700 mb-2">
            Drag & drop file atau klik untuk memilih
          </p>
          <p className="text-sm text-gray-500">
            Mendukung: MP4, MOV, AVI, JPG, PNG, WEBP
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept="video/*,image/*"
            onChange={handleFileSelect}
            className="hidden"
          />
        </div>
      ) : (
        <div className="relative">
          {/* Preview */}
          <div className="rounded-xl overflow-hidden bg-gray-100">
            {mediaType === 'video' ? (
              <video
                src={preview}
                controls
                className="w-full max-h-96 object-contain"
              />
            ) : (
              <img
                src={preview}
                alt="Preview"
                className="w-full max-h-96 object-contain"
              />
            )}
          </div>

          {/* File Info */}
          <div className="mt-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-5 h-5 text-green-500" />
              <div>
                <p className="font-medium text-gray-800">{data.name}</p>
                <p className="text-sm text-gray-500">
                  {mediaType === 'video' ? 'Video' : 'Gambar'} •{' '}
                  {data.file && (data.file.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
            </div>
            <button
              onClick={handleRemove}
              className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Tips */}
          <div className="mt-4 p-4 bg-green-50 rounded-lg">
            <h4 className="font-semibold text-green-800 mb-2">✅ Tips Analisis Akurat</h4>
            <ul className="text-sm text-green-700 space-y-1">
              <li>• Pastikan seluruh tubuh terlihat dalam frame</li>
              <li>• Gunakan tripod untuk mengurangi goyangan</li>
              <li>• Kayuh dengan ritme konstan selama 5-10 detik</li>
              <li>• Rekam dari jarak yang cukup (minimal 3 meter)</li>
            </ul>
          </div>
        </div>
      )}

      {/* Alternative: Camera Capture */}
      <div className="mt-6 border-t pt-6">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">Atau Rekam Langsung</h3>
        <button
          onClick={() => {
            // This will be implemented with camera capture
            alert('Camera capture akan diimplementasikan di langkah berikutnya');
          }}
          className="flex items-center gap-2 px-6 py-3 bg-gray-100 hover:bg-gray-200 rounded-lg transition"
        >
          <Video className="w-5 h-5" />
          <span>Buka Kamera</span>
        </button>
      </div>
    </div>
  );
}
