import { useState, useRef } from 'react';
import { Upload, X, Image as ImageIcon, Loader2 } from 'lucide-react';
import api from '../services/api';

/**
 * Image upload component with drag-and-drop support
 */
export default function ImageUpload({ itemId, currentImage, currentThumbnail, onUploadSuccess }) {
    const [uploading, setUploading] = useState(false);
    const [preview, setPreview] = useState(currentImage || null);
    const [error, setError] = useState(null);
    const [dragActive, setDragActive] = useState(false);
    const fileInputRef = useRef(null);

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true);
        } else if (e.type === 'dragleave') {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFile(e.dataTransfer.files[0]);
        }
    };

    const handleChange = (e) => {
        e.preventDefault();
        if (e.target.files && e.target.files[0]) {
            handleFile(e.target.files[0]);
        }
    };

    const handleFile = async (file) => {
        // Validate file type
        const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
        if (!validTypes.includes(file.type)) {
            setError('Please upload a valid image file (JPG, PNG, GIF, or WebP)');
            return;
        }

        // Validate file size (10MB)
        if (file.size > 10 * 1024 * 1024) {
            setError('File size must be less than 10MB');
            return;
        }

        setError(null);
        setUploading(true);

        // Create preview
        const reader = new FileReader();
        reader.onloadend = () => {
            setPreview(reader.result);
        };
        reader.readAsDataURL(file);

        // Upload to server
        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await api.post(`/items/${itemId}/image`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            console.log('Image uploaded successfully:', response.data);

            if (onUploadSuccess) {
                onUploadSuccess(response.data);
            }
        } catch (err) {
            console.error('Error uploading image:', err);
            setError(err.response?.data?.error || 'Failed to upload image');
            setPreview(currentImage); // Revert to current image
        } finally {
            setUploading(false);
        }
    };

    const handleDelete = async () => {
        if (!window.confirm('Are you sure you want to delete this image?')) {
            return;
        }

        setUploading(true);
        setError(null);

        try {
            await api.delete(`/items/${itemId}/image`);
            setPreview(null);

            if (onUploadSuccess) {
                onUploadSuccess({ imageUrl: null, thumbnailUrl: null });
            }
        } catch (err) {
            console.error('Error deleting image:', err);
            setError(err.response?.data?.error || 'Failed to delete image');
        } finally {
            setUploading(false);
        }
    };

    const handleClick = () => {
        fileInputRef.current?.click();
    };

    return (
        <div className="image-upload-container">
            <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleChange}
                style={{ display: 'none' }}
            />

            {preview ? (
                <div className="image-preview">
                    <img src={preview} alt="Item preview" />
                    {!uploading && (
                        <button
                            onClick={handleDelete}
                            className="delete-button"
                            title="Delete image"
                        >
                            <X size={20} />
                        </button>
                    )}
                    {uploading && (
                        <div className="upload-overlay">
                            <Loader2 className="spinner" size={32} />
                            <p>Uploading...</p>
                        </div>
                    )}
                </div>
            ) : (
                <div
                    className={`upload-area ${dragActive ? 'drag-active' : ''}`}
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                    onClick={handleClick}
                >
                    {uploading ? (
                        <div className="uploading-state">
                            <Loader2 className="spinner" size={48} />
                            <p>Uploading...</p>
                        </div>
                    ) : (
                        <>
                            <ImageIcon size={48} className="upload-icon" />
                            <p className="upload-text">
                                <strong>Click to upload</strong> or drag and drop
                            </p>
                            <p className="upload-hint">
                                JPG, PNG, GIF or WebP (max 10MB)
                            </p>
                        </>
                    )}
                </div>
            )}

            {error && (
                <div className="error-message">
                    <X size={16} />
                    <span>{error}</span>
                </div>
            )}

            <style jsx>{`
        .image-upload-container {
          width: 100%;
        }

        .upload-area {
          border: 2px dashed rgba(255, 255, 255, 0.2);
          border-radius: 12px;
          padding: 40px 20px;
          text-align: center;
          cursor: pointer;
          transition: all 0.3s ease;
          background: rgba(255, 255, 255, 0.05);
        }

        .upload-area:hover {
          border-color: rgba(99, 102, 241, 0.5);
          background: rgba(99, 102, 241, 0.1);
        }

        .upload-area.drag-active {
          border-color: #6366f1;
          background: rgba(99, 102, 241, 0.2);
        }

        .upload-icon {
          color: rgba(255, 255, 255, 0.5);
          margin-bottom: 16px;
        }

        .upload-text {
          color: rgba(255, 255, 255, 0.9);
          margin-bottom: 8px;
        }

        .upload-hint {
          color: rgba(255, 255, 255, 0.5);
          font-size: 14px;
        }

        .image-preview {
          position: relative;
          border-radius: 12px;
          overflow: hidden;
          background: rgba(0, 0, 0, 0.2);
        }

        .image-preview img {
          width: 100%;
          height: auto;
          display: block;
        }

        .delete-button {
          position: absolute;
          top: 12px;
          right: 12px;
          background: rgba(239, 68, 68, 0.9);
          color: white;
          border: none;
          border-radius: 50%;
          width: 36px;
          height: 36px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.2s;
        }

        .delete-button:hover {
          background: #dc2626;
          transform: scale(1.1);
        }

        .upload-overlay {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.7);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          color: white;
        }

        .uploading-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
          color: rgba(255, 255, 255, 0.7);
        }

        .spinner {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        .error-message {
          margin-top: 12px;
          padding: 12px;
          background: rgba(239, 68, 68, 0.1);
          border: 1px solid rgba(239, 68, 68, 0.3);
          border-radius: 8px;
          color: #fca5a5;
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
        }
      `}</style>
        </div>
    );
}
