import React, { useState, useEffect, useMemo } from "react";
import {
  sanitizeImageUrl,
  getCategoryFallbackImage,
  createCulinarySvgFallback,
} from "../utils/imageFallback";

function SafeFoodImage({
  src,
  alt = "Dish image",
  category = "",
  className = "",
  loading = "lazy",
  decoding = "async",
  fetchPriority,
  onLoadStatusChange,
}) {
  const initialSrc = useMemo(
    () => sanitizeImageUrl(src, category),
    [src, category]
  );
  const fallbackSrc = useMemo(
    () => getCategoryFallbackImage(category),
    [category]
  );
  const svgFallback = useMemo(
    () => createCulinarySvgFallback(alt, category),
    [alt, category]
  );

  const [currentSrc, setCurrentSrc] = useState(initialSrc);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setCurrentSrc(initialSrc);
    setHasError(false);
  }, [initialSrc]);

  const handleError = () => {
    if (hasError) {
      // Final guaranteed local SVG fallback; never retry external URLs
      if (currentSrc !== svgFallback) {
        setCurrentSrc(svgFallback);
      }
      return;
    }

    setHasError(true);
    if (currentSrc !== fallbackSrc) {
      setCurrentSrc(fallbackSrc);
      onLoadStatusChange?.("fallback");
    } else {
      setCurrentSrc(svgFallback);
      onLoadStatusChange?.("svg-fallback");
    }
  };

  return (
    <img
      src={currentSrc}
      alt={alt}
      loading={loading}
      decoding={decoding}
      fetchPriority={fetchPriority}
      onError={handleError}
      onLoad={() => {
        if (!hasError) onLoadStatusChange?.("ok");
      }}
      className={className}
    />
  );
}

export default React.memo(SafeFoodImage);
