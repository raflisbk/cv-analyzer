"use client";

import { useEffect } from "react";
import { mountScrollLock } from "./mount";
import "./snap.css";

export default function ScrollLock() {
  useEffect(() => {
    let cancelled = false;
    let detach = () => {};
    void mountScrollLock()
      .then((release) => {
        if (cancelled) {
          release();
        } else {
          detach = release;
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
      detach();
    };
  }, []);
  return null;
}
