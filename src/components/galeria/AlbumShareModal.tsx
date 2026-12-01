"use client";

import React, { useState, useEffect } from "react";
import {
  Share2,
  Copy,
  Check,
  X,
  ExternalLink,
  MessageCircle,
  Calendar,
  Camera,
} from "lucide-react";
import { GalleryAlbum } from "@/types";

interface AlbumShareModalProps {
  album: GalleryAlbum | null;
  photoCount?: number;
  onClose: () => void;
}

export default function AlbumShareModal({
  album,
  photoCount,
  onClose,
}: AlbumShareModalProps) {
  const [copied, setCopied] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);

  useEffect(() => {
    setCopied(false);
    setCanNativeShare(
      typeof navigator !== "undefined" && typeof navigator.share === "function"
    );
  }, [album?.id]);

  if (!album) return null;

  const tab = album.albumType === "community" ? "community" : "pro_studio";
  const origin =
    typeof window !== "undefined" &&
    !window.location.origin.includes("localhost")
      ? window.location.origin
      : "https://goldensantacruz.vercel.app";
  const albumUrl = `${origin}/galeria?album=${encodeURIComponent(
    album.id
  )}&tab=${tab}`;

  const shareText = `Te comparto el álbum «${album.title}» de Golden Sport Academy Santa Cruz.\n\nPuedes ver y descargar las fotografías aquí:\n${albumUrl}`;
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  const handleCopyLink = async () => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(albumUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
        return;
      }
    } catch {
      // Fallback abajo
    }
    const input = document.getElementById(
      "album-share-url-input"
    ) as HTMLInputElement | null;
    if (input) {
      input.select();
      document.execCommand("copy");
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator === "undefined" || !navigator.share) return;
    try {
      await navigator.share({
        title: `${album.title} • Golden Sport Academy Santa Cruz`,
        text: `Te comparto el álbum «${album.title}» de Golden Sport Academy Santa Cruz.`,
        url: albumUrl,
      });
    } catch {
      // Usuario canceló compartir
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-3xl bg-dark-900 border-2 border-golden-500/50 p-6 space-y-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-golden-500/20 border border-golden-500/40 flex items-center justify-center text-golden-400 shrink-0">
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-golden-400 block">
                Compartir álbum digital
              </span>
              <h3 className="text-base sm:text-lg font-black text-white leading-snug">
                {album.title}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] rounded-xl bg-dark-800 hover:bg-dark-700 text-gray-400 hover:text-white flex items-center justify-center border border-gray-700"
            aria-label="Cerrar ventana"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-gray-300">
          {album.eventDate && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-dark-950 border border-gray-800">
              <Calendar className="w-3.5 h-3.5 text-golden-400" />
              <span>{album.eventDate}</span>
            </span>
          )}
          {typeof photoCount === "number" && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-dark-950 border border-gray-800">
              <Camera className="w-3.5 h-3.5 text-golden-400" />
              <span>
                {photoCount} {photoCount === 1 ? "fotografía" : "fotografías"}
              </span>
            </span>
          )}
        </div>

        <div className="space-y-2">
          <label
            htmlFor="album-share-url-input"
            className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider"
          >
            Enlace directo del álbum
          </label>
          <div className="flex items-center gap-2">
            <input
              id="album-share-url-input"
              type="text"
              readOnly
              value={albumUrl}
              onFocus={(e) => e.currentTarget.select()}
              className="flex-1 min-h-[44px] px-3.5 py-2.5 rounded-xl bg-dark-950 border border-gray-700 text-gray-200 text-xs font-mono focus:outline-none focus:border-golden-500"
            />
            <button
              type="button"
              onClick={handleCopyLink}
              className={`min-h-[44px] px-4 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider flex items-center gap-1.5 transition-all shrink-0 ${
                copied
                  ? "bg-emerald-600 text-white"
                  : "bg-golden-500 hover:bg-golden-400 text-dark-950"
              }`}
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>¡Copiado!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copiar enlace</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noreferrer"
            className="min-h-[44px] px-4 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg transition-all"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Compartir por WhatsApp</span>
          </a>

          {canNativeShare ? (
            <button
              type="button"
              onClick={handleNativeShare}
              className="min-h-[44px] px-4 py-3 rounded-2xl bg-dark-800 hover:bg-dark-700 text-golden-300 font-black text-xs uppercase tracking-wider border border-golden-500/40 flex items-center justify-center gap-2 transition-all"
            >
              <Share2 className="w-4 h-4" />
              <span>Compartir desde el dispositivo</span>
            </button>
          ) : (
            <a
              href={albumUrl}
              target="_blank"
              rel="noreferrer"
              className="min-h-[44px] px-4 py-3 rounded-2xl bg-dark-800 hover:bg-dark-700 text-golden-300 font-black text-xs uppercase tracking-wider border border-golden-500/40 flex items-center justify-center gap-2 transition-all"
            >
              <ExternalLink className="w-4 h-4" />
              <span>Abrir álbum</span>
            </a>
          )}
        </div>

        {canNativeShare && (
          <div className="pt-1 flex justify-center">
            <a
              href={albumUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-400 hover:text-golden-400 py-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Abrir álbum en nueva pestaña</span>
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
