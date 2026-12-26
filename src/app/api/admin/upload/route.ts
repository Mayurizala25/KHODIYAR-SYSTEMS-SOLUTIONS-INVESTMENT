import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/admin";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/svg+xml",
]);
const ALLOWED_DOCUMENT_TYPES = new Set(["application/pdf"]);
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export async function POST(request: Request) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "No file provided." },
        { status: 400 }
      );
    }

    const requestedFolder = String(formData.get("folder") ?? "products").trim();
    const folder = new Set(["products", "categories", "site", "documents"]).has(
      requestedFolder
    )
      ? requestedFolder
      : "products";

    const isAllowed =
      folder === "documents"
        ? ALLOWED_DOCUMENT_TYPES.has(file.type) || ALLOWED_IMAGE_TYPES.has(file.type)
        : ALLOWED_IMAGE_TYPES.has(file.type);

    if (!isAllowed) {
      return NextResponse.json(
        {
          error:
            folder === "documents"
              ? "Only PDF, JPG, PNG, WebP, or SVG files are allowed."
              : "Only JPG, PNG, WebP, or SVG images are allowed.",
        },
        { status: 400 }
      );
    }

    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json(
        { error: "File must be 5 MB or smaller." },
        { status: 400 }
      );
    }

    const ext = file.name.split(".").pop()?.toLowerCase() || (folder === "documents" ? "pdf" : "jpg");
    const safeName = `${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 8)}.${ext}`;
    const objectPath = `${folder}/${safeName}`;

    const admin = createSupabaseAdminClient();
    const buffer = Buffer.from(await file.arrayBuffer());

    const { error: uploadError } = await admin.storage
      .from("product-images")
      .upload(objectPath, buffer, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      return NextResponse.json(
        { error: uploadError.message },
        { status: 400 }
      );
    }

    const {
      data: { publicUrl },
    } = admin.storage.from("product-images").getPublicUrl(objectPath);

    return NextResponse.json({ publicUrl });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Upload failed." },
      { status: 500 }
    );
  }
}
