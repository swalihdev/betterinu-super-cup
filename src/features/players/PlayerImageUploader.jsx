import React, { useState, useRef } from 'react';
import {
  Upload,
  CheckCircle2,
  Trash2,
} from 'lucide-react';
import { cloudinaryService } from '../../services/cloudinary/cloudinary.service';
import { PlayerPhoto } from './PlayerPhoto';

export function PlayerImageUploader({
  value,
  photoUrl = '',
  onChange,
  label = 'Player photo (PNG, JPG, WebP)',
}) {
  const currentUrl = value !== undefined ? value : photoUrl;
  const fileInputRef = useRef(null);
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [uploadStatus, setUploadStatus] = useState('');

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError('');
    setUploadStatus('');
    setIsUploading(true);
    setProgress(15);

    try {
      const result = await cloudinaryService.uploadPlayerImage(file, {
        onProgress: (p) => setProgress(p),
      });

      setUploadStatus('Photo uploaded');
      onChange(result.url);
    } catch (err) {
      setError(err.message || 'Photo upload failed');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label className="block text-xs font-medium text-[color:var(--staff-muted)]">
          {label}
        </label>
        {uploadStatus && !error && (
          <span role="status" className="text-xs font-medium flex items-center gap-1 text-[color:var(--staff-success)]">
            <CheckCircle2 className="w-3 h-3 shrink-0" />
            <span>{uploadStatus}</span>
          </span>
        )}
      </div>

      <div className="flex items-center gap-3 p-2.5 rounded-xl bg-[var(--staff-subtle)] border border-[color:var(--staff-line)]">
        <PlayerPhoto source={currentUrl} alt="Player photo preview" small
          className="w-14 aspect-[4/5] rounded-lg bg-[var(--staff-surface)] border border-[color:var(--staff-line)] shrink-0" />

        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/jpg,image/webp,.png,.jpg,.jpeg,.webp"
              onChange={handleFileChange}
              aria-label="Upload player photo"
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="inline-flex min-h-11 items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--staff-blue)] text-white text-xs font-semibold hover:bg-[#1810c2] transition-colors disabled:opacity-50"
            >
              <Upload className="w-3.5 h-3.5" />
              {isUploading
                ? `Uploading ${progress}%`
                : currentUrl
                ? 'Change photo'
                : 'Upload photo'}
            </button>

            {currentUrl && (
              <button
                type="button"
                onClick={() => {
                  onChange('');
                  setUploadStatus('');
                  setError('');
                }}
                className="inline-flex min-h-11 items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[var(--staff-surface)] text-[color:var(--staff-danger)] border border-[color:var(--staff-line)] text-xs font-medium hover:bg-[#EF4444]/10 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Remove
              </button>
            )}
          </div>

          <input
            type="text"
            aria-label="Player photo URL"
            placeholder="Or paste a photo URL"
            value={currentUrl && currentUrl.startsWith('data:') ? '' : currentUrl || ''}
            onChange={(e) => {
              setError('');
              onChange(e.target.value);
            }}
            className="w-full bg-[var(--staff-surface)] border border-[color:var(--staff-line)] rounded-lg px-2.5 py-1 text-xs text-[color:var(--staff-ink)] placeholder-[color:var(--staff-muted)] focus:outline-none focus:border-[color:var(--staff-blue)]"
          />
          <p className="text-xs text-[color:var(--staff-muted)]">Use an original portrait or a transparent cutout for the clearest result.</p>
        </div>
      </div>

      {error && (
        <p className="text-xs text-[color:var(--staff-danger)]" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export default PlayerImageUploader;
