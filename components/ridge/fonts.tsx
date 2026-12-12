"use client";

import { preload } from "react-dom";

export function RidgeFonts() {
  const font = {
    as: "font",
    type: "font/woff2",
    crossOrigin: "anonymous",
  } as const;
  preload("/fonts/dm-sans.woff2", font);
  preload("/fonts/ridge-hangul.woff2", font);
  return null;
}
