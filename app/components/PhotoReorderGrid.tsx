"use client";

import { useState, DragEvent } from "react";

export function PhotoReorderGrid({
  photos,
  onChange,
}: {
  photos: string[];
  onChange: (next: string[]) => void;
}) {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);

  function handleDrop(targetIndex: number) {
    if (dragIndex === null || dragIndex === targetIndex) {
      setDragIndex(null);
      setOverIndex(null);
      return;
    }
    const next = [...photos];
    const [moved] = next.splice(dragIndex, 1);
    next.splice(targetIndex, 0, moved);
    onChange(next);
    setDragIndex(null);
    setOverIndex(null);
  }

  function removeAt(index: number) {
    const next = [...photos];
    next.splice(index, 1);
    onChange(next);
  }

  if (!photos.length) return null;

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8, marginTop: 10 }}>
      {photos.map((url, i) => (
        <div
          key={url + i}
          draggable
          onDragStart={() => setDragIndex(i)}
          onDragOver={(e: DragEvent) => { e.preventDefault(); setOverIndex(i); }}
          onDragLeave={() => setOverIndex((prev) => (prev === i ? null : prev))}
          onDrop={() => handleDrop(i)}
          onDragEnd={() => { setDragIndex(null); setOverIndex(null); }}
          style={{
            position: "relative",
            cursor: "grab",
            opacity: dragIndex === i ? 0.4 : 1,
            outline: overIndex === i && dragIndex !== null && dragIndex !== i ? "2px solid var(--wine)" : "none",
            outlineOffset: -2,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={url}
            alt={`photo-${i}`}
            style={{ width: "100%", aspectRatio: "4/3", objectFit: "cover", display: "block", pointerEvents: "none" }}
          />
          {i === 0 && (
            <span style={{ position: "absolute", bottom: 2, left: 2, background: "var(--wine)", color: "#fff", fontSize: 9, fontWeight: 700, padding: "2px 6px" }}>
              メイン
            </span>
          )}
          <button
            type="button"
            onClick={() => removeAt(i)}
            style={{ position: "absolute", top: 2, right: 2, background: "#171817", color: "#fff", border: "none", width: 20, height: 20, fontSize: 11, cursor: "pointer" }}
          >×</button>
        </div>
      ))}
    </div>
  );
}
