import React, { useState, useEffect } from "react";
import {
  sanitizeImageUrl,
  getCategoryFallbackImage,
  createCulinarySvgFallback,
} from "../utils/imageFallback";

export default function SafeFoodImage({
  src,
  alt = "Dish image",
  category = "",
  className = "",
  loading = "lazy",
  onLoadStatusChange,
}) {
  const initialSrc = sanitizeImageUrl(src, category);
  const categoryFallback = getCategoryFallbackImage(category);
  const svgFallback = createCulinarySvgFallback(alt, category);

  const [currentSrc, setCurrentSrc] = useState(initialSrc);
  const [tier, setTier] = useState(0);

  useEffect(() => {
    setCurrentSrc(sanitizeImageUrl(src, category));
    setTier(0);
  }, [src, category]);

  const handleError = () => {
    if (tier === 0 && currentSrc !== categoryFallback) {
      setTier(1);
      setCurrentSrc(categoryFallback);
      onLoadStatusChange?.("fallback");
    } else if (tier <= 1) {
      setTier(2);
      setCurrentSrc(svgFallback);
      onLoadStatusChange?.("svg-fallback");
    }
  };

  return (
    <img
      src={currentSrc}
      alt={alt}
      loading={loading}
      onError={handleError}
      onLoad={() => {
        if (tier === 0) onLoadStatusChange?.("ok");
      }}
      className={className}
    />
  );
}
