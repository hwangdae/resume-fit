import { NextResponse } from "next/server";
import { extractText, getDocumentProxy } from "unpdf";

const MAX_SIZE = 4 * 1024 * 1024; // Vercel 요청 본문 한도(약 4.5MB)를 고려

export async function POST(req: Request) {
  const form = await req.formData();
  const file = form.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "파일이 없어요." }, { status: 400 });
  }
  if (file.type !== "application/pdf") {
    return NextResponse.json({ error: "PDF 파일만 올릴 수 있어요." }, { status: 400 });
  }
  if (file.size > MAX_SIZE) {
    return NextResponse.json({ error: "4MB 이하 파일만 올릴 수 있어요." }, { status: 413 });
  }

  try {
    const buffer = new Uint8Array(await file.arrayBuffer());
    const pdf = await getDocumentProxy(buffer);
    const { text } = await extractText(pdf, { mergePages: true });
    const trimmed = text.trim();

    if (trimmed.length < 50) {
      return NextResponse.json(
        { error: "텍스트를 읽을 수 없어요. 스캔한 이미지 PDF일 수 있어요." },
        { status: 422 }
      );
    }
    return NextResponse.json({ text: trimmed });
  } catch {
    return NextResponse.json({ error: "PDF를 읽는 중 오류가 났어요." }, { status: 500 });
  }
}