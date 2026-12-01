import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

const MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/webp", "image/jpeg", "image/png"]);

function sanitizeSegment(value: string, fallback: string): string {
  const clean = value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_+|_+$/g, "");
  return clean || fallback;
}

export async function POST(req: NextRequest) {
  try {
    const supabaseUrl =
      process.env.NEXT_PUBLIC_SUPABASE_URL || "https://xmvrmgwoyjmclkadeukj.supabase.co";
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!serviceRoleKey) {
      return NextResponse.json(
        { error: "Falta SUPABASE_SERVICE_ROLE_KEY en el servidor para subir archivos a Storage." },
        { status: 503 }
      );
    }

    const formData = await req.formData();
    const file = formData.get("file");
    const albumIdRaw = String(formData.get("albumId") || "general");
    const filenameHintRaw = String(formData.get("filenameHint") || "foto.webp");

    if (!file || !(file instanceof Blob)) {
      return NextResponse.json({ error: "Archivo de imagen requerido." }, { status: 400 });
    }

    if (file.size === 0 || file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "La imagen supera el límite máximo permitido de 10 MB." },
        { status: 400 }
      );
    }

    const contentType = ALLOWED_TYPES.has(file.type) ? file.type : "image/webp";
    const ext = contentType === "image/jpeg" ? "jpg" : contentType === "image/png" ? "png" : "webp";
    const safeAlbum = sanitizeSegment(albumIdRaw, "general");
    const baseName = sanitizeSegment(filenameHintRaw.replace(/\.[a-zA-Z0-9]+$/, ""), "foto");
    const uniqueSuffix = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const storagePath = `${safeAlbum}/${uniqueSuffix}_${baseName}.${ext}`;

    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false },
    });

    const buffer = Buffer.from(await file.arrayBuffer());
    const { error: uploadError } = await supabaseAdmin.storage
      .from("gallery")
      .upload(storagePath, buffer, {
        contentType,
        cacheControl: "31536000",
        upsert: false,
      });

    if (uploadError) {
      return NextResponse.json(
        { error: uploadError.message || "No se pudo guardar la imagen en Supabase Storage." },
        { status: 502 }
      );
    }

    const { data: pub } = supabaseAdmin.storage.from("gallery").getPublicUrl(storagePath);
    return NextResponse.json({
      success: true,
      path: storagePath,
      publicUrl: pub.publicUrl,
    });
  } catch (err: any) {
    console.error("[API gallery/upload] Error:", err);
    return NextResponse.json(
      { error: err?.message || "Error inesperado al subir imagen." },
      { status: 500 }
    );
  }
}
