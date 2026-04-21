/**
 * StarRating.jsx - Interactive or display-only star rating widget.
 * Props:
 *   value    - current rating (0-5)
 *   onChange - called with new rating (omit for readonly)
 *   readonly - disable interaction
 *   size     - "sm" | "md" | "lg"
 */

import React, { useState } from "react";

const SIZE_MAP = { sm: "text-sm", md: "text-xl", lg: "text-3xl" };

export default function StarRating({ value = 0, onChange, readonly = false, size = "md" }) {
  const [hovered, setHovered] = useState(null);
  const display = hovered ?? value;

  return (
    <div className={`flex gap-0.5 ${SIZE_MAP[size]}`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={readonly}
          onClick={() => !readonly && onChange?.(star)}
          onMouseEnter={() => !readonly && setHovered(star)}
          onMouseLeave={() => !readonly && setHovered(null)}
          className={`transition-colors duration-100 ${readonly ? "cursor-default" : "cursor-pointer"} ${
            star <= display ? "text-yellow-400" : "text-gray-600"
          }`}
          aria-label={`${star} star`}
        >
          ★
        </button>
      ))}
    </div>
  );
}
