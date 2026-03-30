"use client"
import Image from "next/image"
import { Plus, Check } from "lucide-react"
import { useBookStore } from "@/store/bookStore"
import type { Image as ImageType } from "@/types"
import { useState } from "react"

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || ""

function getImageUrl(path: string) {
  if (path.startsWith("http")) return path
  return `${SUPABASE_URL}/storage/v1/object/public/images/${path}`
}

interface Props { image: ImageType }

export default function ImageCard({ image }: Props) {
  const { addImage, removeImage, hasImage } = useBookStore()
  const selected = hasImage(image.id)
  const [animating, setAnimating] = useState(false)

  function toggle() {
    setAnimating(true)
    setTimeout(() => setAnimating(false), 400)
    if (selected) removeImage(image.id)
    else addImage(image)
  }

  return (
    <div
      onClick={toggle}
      style={{
        background: "var(--color-surface)",
        borderRadius: "var(--radius-md)",
        overflow: "hidden",
        boxShadow: selected
          ? "0 0 0 3px var(--color-primary), var(--shadow-card)"
          : "var(--shadow-card)",
        transition: "all 0.25s cubic-bezier(0.4,0,0.2,1)",
        cursor: "pointer",
        transform: animating ? "scale(0.96)" : "scale(1)",
        position: "relative",
      }}
    >
      {/* Thumbnail */}
      <div style={{ position: "relative", aspectRatio: "3/4", overflow: "hidden", background: "#f5f5f5" }}>
        <Image
          src={getImageUrl(image.thumbnail_path || image.storage_path)}
          alt={image.title}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          style={{ objectFit: "cover", transition: "transform 0.3s" }}
        />

        {/* Overlay */}
        <div style={{
          position: "absolute", inset: 0,
          background: selected ? "rgba(255,107,107,0.12)" : "transparent",
          transition: "background 0.2s",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <div style={{
            width: 48, height: 48, borderRadius: "50%",
            background: selected ? "var(--color-primary)" : "rgba(255,255,255,0.92)",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 2px 12px rgba(0,0,0,0.15)",
            transform: animating ? "scale(1.35)" : "scale(1)",
            transition: "all 0.25s cubic-bezier(0.175, 0.885, 0.32, 1.275)",
          }}>
            {selected
              ? <Check size={22} color="white" strokeWidth={3} />
              : <Plus size={22} color="var(--color-primary)" strokeWidth={2.5} />
            }
          </div>
        </div>

        {/* Selected badge */}
        {selected && (
          <div style={{
            position: "absolute", top: 8, right: 8,
            background: "var(--color-primary)", color: "white",
            borderRadius: "999px", padding: "2px 10px",
            fontSize: "0.7rem", fontWeight: 800,
            boxShadow: "0 2px 8px rgba(255,107,107,0.45)",
          }}>
            ✓ No livro
          </div>
        )}
      </div>

      {/* Footer */}
      <div style={{
        padding: "10px 12px",
        display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8,
      }}>
        <span style={{
          fontSize: "0.82rem", fontWeight: 600, color: "var(--color-text)",
          overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
        }}>
          {image.title}
        </span>
        <span style={{
          fontSize: "0.7rem", fontWeight: 700,
          background: "var(--color-surface-2)", color: "var(--color-text-muted)",
          borderRadius: "999px", padding: "2px 8px", flexShrink: 0,
        }}>
          {image.category}
        </span>
      </div>
    </div>
  )
}
