import React, { useState, useRef } from "react";
import { Upload, X, Check, Loader2, AlertCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { createCulinarySvgFallback } from "../utils/imageFallback";

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api`;

export default function FileUpload({
  label = "Upload Image",
  value = "",
  onChange,
  required = false,
  aspectRatio = "video",
}) {
  const { token } = useAuth();
  const fileInputRef = useRef(null);

  const [preview, setPreview] = useState(value || "");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [dragActive, setDragActive] = useState(false);

  React.useEffect(() => {
    setPreview(value || "");
  }, [value]);

  const handleFile = async (file) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file (PNG, JPG, WEBP, GIF)");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("File size cannot exceed 10 MB");
      return;
    }

    setError("");
    setUploading(true);

    const localPreviewUrl = URL.createObjectURL(file);
    setPreview(localPreviewUrl);

    try {
      const formData = new FormData();
      formData.append("image", file);

      const headers = {};
      if (token) headers.Authorization = `Bearer ${token}`;

      const res = await fetch(`${API_URL}/upload`, {
        method: "POST",
        headers,
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to upload image");
      }

      const finalUrl = data.url || data.relativeUrl;
      setPreview(finalUrl);
      onChange?.(finalUrl);
    } catch (err) {
      console.warn("Server upload failed, using local Base64 fallback:", err);
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64Url = reader.result;
        setPreview(base64Url);
        onChange?.(base64Url);
      };
      reader.readAsDataURL(file);
    } finally {
      setUploading(false);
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

  const handleRemove = (e) => {
    e.stopPropagation();
    setPreview("");
    onChange?.("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="space-y-1.5 w-full">
      {label && (
        <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400">
          {label} {required && <span className="text-[#C8A15A]">*</span>}
        </label>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.[0]) handleFile(e.target.files[0]);
        }}
      />

      <div
        onClick={() => fileInputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          setDragActive(false);
        }}
        onDrop={handleDrop}
        className={`relative border-2 border-dashed rounded-2xl p-4 transition-all cursor-pointer flex flex-col items-center justify-center overflow-hidden ${
          dragActive
            ? "border-[#C8A15A] bg-[#C8A15A]/10"
            : "border-white/15 bg-white/[0.02] hover:border-[#C8A15A]/50"
        }`}
      >
        {preview ? (
          <div className="relative w-full group">
            <div
              className={`w-full overflow-hidden rounded-xl bg-zinc-900 flex items-center justify-center ${
                aspectRatio === "square" ? "h-36 max-w-[160px] mx-auto" : "h-44"
              }`}
            >
              <img
                src={preview}
                alt="Uploaded preview"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = createCulinarySvgFallback("Image Preview", "Check URL");
                  setError("Preview URL failed to load — showing fallback artwork.");
                }}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl flex items-center justify-center gap-3">
              <span className="text-white text-xs font-bold px-3 py-1.5 bg-black/70 rounded-lg border border-white/15">
                Click to Change
              </span>
              <button
                type="button"
                onClick={handleRemove}
                className="p-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg transition-colors"
                title="Remove image"
              >
                <X size={16} />
              </button>
            </div>

            <div className="absolute top-2 right-2 bg-black/80 border border-[#C8A15A]/40 px-2.5 py-1 rounded-full flex items-center gap-1 text-[11px] font-bold text-[#E2BD75]">
              <Check size={12} className="text-emerald-400" />
              <span>Attached</span>
            </div>
          </div>
        ) : (
          <div className="py-5 flex flex-col items-center text-center space-y-2">
            <div className="w-11 h-11 rounded-2xl bg-[#C8A15A]/15 border border-[#C8A15A]/30 text-[#E2BD75] flex items-center justify-center">
              <Upload size={20} />
            </div>
            <div>
              <p className="text-xs sm:text-sm font-semibold text-[#F5F2EB]">
                Click to upload{" "}
                <span className="font-normal text-zinc-400">or drag & drop</span>
              </p>
              <p className="text-[11px] text-zinc-500 mt-0.5">
                PNG, JPG, WEBP or GIF (Max 10MB)
              </p>
            </div>
          </div>
        )}

        {uploading && (
          <div className="absolute inset-0 bg-black/75 backdrop-blur-sm flex flex-col items-center justify-center gap-2 z-10">
            <Loader2 size={22} className="text-[#C8A15A] animate-spin" />
            <p className="text-xs font-bold text-[#E2BD75]">Uploading image...</p>
          </div>
        )}
      </div>

      {error && (
        <p className="text-xs text-rose-400 flex items-center gap-1 font-medium mt-1">
          <AlertCircle size={12} /> {error}
        </p>
      )}
    </div>
  );
}
