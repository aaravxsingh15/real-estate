"use client";

// Reads uploaded files in the browser so only text (small) is sent to the server.
// Vercel limits request bodies to ~4.5 MB, so big PDFs must be read client-side.
export type Extracted = { text: string; pdfBase64?: string; fileName: string; pages?: number };

const MAX_RAW_PDF = 3 * 1024 * 1024; // scanned PDFs are sent as-is up to this size

export async function extractFile(file: File): Promise<Extracted> {
  const name = file.name.toLowerCase();
  if (name.endsWith(".pdf")) {
    const buf = new Uint8Array(await file.arrayBuffer());
    const { extractText, getDocumentProxy } = await import("unpdf");
    const pdf = await getDocumentProxy(buf.slice());
    const { totalPages, text } = await extractText(pdf, { mergePages: true });
    const clean = (text as string).trim();
    if (clean.length > 200) return { text: clean, fileName: file.name, pages: totalPages };
    if (file.size <= MAX_RAW_PDF) return { text: "", pdfBase64: await toBase64(file), fileName: file.name, pages: totalPages };
    throw new Error("This PDF looks scanned (no text layer) and is larger than 3 MB. Please run OCR or upload a smaller file.");
  }
  if (name.endsWith(".docx")) {
    const mammoth = await import("mammoth");
    const { value } = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
    return { text: value.trim(), fileName: file.name };
  }
  if (name.endsWith(".eml")) {
    const raw = await file.text();
    return { text: raw.replace(/=\r?\n/g, "").replace(/<[^>]+>/g, " "), fileName: file.name };
  }
  return { text: (await file.text()).trim(), fileName: file.name };
}

async function toBase64(file: File): Promise<string> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}
