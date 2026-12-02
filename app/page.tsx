"use client";

import { useState } from "react";
import Image from "next/image";

export default function Home() {
  const [resumeText, setResumeText] = useState("");
  const [fileName, setFileName] = useState("");
  const [jobPosting, setJobPosting] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);

  async function handleFile(file: File) {
    if (loading) return; // 추출 중 중복 업로드 방지
    setError("");
    if (file.type !== "application/pdf")
      return setError("PDF 파일만 올릴 수 있어요.");
    if (file.size > 4 * 1024 * 1024)
      return setError("4MB 이하 파일만 올릴 수 있어요.");

    setLoading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/extract", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "추출에 실패했어요.");
      console.log(data)
      setResumeText(data.text);
      setFileName(file.name);
    } catch (e) {
      // 실패하면 이전 결과가 남아 분석 버튼이 켜져 있지 않도록 초기화
      setResumeText("");
      setFileName("");
      setError(e instanceof Error ? e.message : "알 수 없는 오류가 났어요.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-4xl space-y-8 p-6">
      <h1 className="text-2xl font-bold">
        <Image
          src="/refit_logo.svg"
          alt="refit 로고"
          width={82}
          height={32}
          priority
        />
      </h1>

      {/* 1. 이력서 업로드 */}
      <section className="space-y-2">
        <h2 className="font-semibold">1. 이력서 PDF 업로드</h2>
        <label
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            const file = e.dataTransfer.files[0];
            if (file) handleFile(file);
          }}
          className={`flex h-36 cursor-pointer items-center justify-center rounded-lg border-2 border-dashed text-sm ${
            dragging ? "border-blue-500 bg-blue-50" : "border-gray-300"
          }`}
        >
          {loading
            ? "텍스트 추출 중..."
            : fileName || "PDF를 끌어다 놓거나 클릭해서 선택"}
          <input
            type="file"
            accept="application/pdf"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = ""; // 같은 파일을 다시 선택해도 onChange가 동작하도록
              if (file) handleFile(file);
            }}
          />
        </label>
        {error && <p className="text-sm text-red-600">{error}</p>}
      </section>

      {/* 2. 추출 결과 미리보기 */}
      {resumeText && (
        <section className="space-y-2">
          <h2 className="font-semibold">
            추출된 텍스트 미리보기 ({resumeText.length}자)
          </h2>
          <pre className="max-h-64 overflow-auto whitespace-pre-wrap rounded-lg bg-gray-100 text-gray-800 p-4 text-sm">
            {resumeText}
          </pre>
        </section>
      )}

      {/* 3. 채용공고 입력 */}
      <section className="space-y-2">
        <h2 className="font-semibold">2. 채용공고 붙여넣기</h2>
        <textarea
          value={jobPosting}
          onChange={(e) => setJobPosting(e.target.value)}
          placeholder="채용공고 내용을 붙여넣으세요"
          className="h-48 w-full rounded-lg border p-3 text-sm"
        />
        <p className="text-right text-xs text-gray-500">
          {jobPosting.length}자
        </p>
      </section>

      <button
        disabled={!resumeText || jobPosting.length < 50}
        className="w-full rounded-lg bg-[#8B5CF6] px-5 py-2 text-white disabled:bg-[#2E2A45] cursor-pointer disabled:cursor-not-allowed"
      >
        분석하기
      </button>
    </main>
  );
}