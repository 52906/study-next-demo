import { readFile } from "node:fs/promises";
import path from "node:path";

async function readServerNotes() {
  const filePath = path.join(process.cwd(), "src/data/server-notes.txt");
  return readFile(filePath, "utf-8");
}

/** 服务端组件：async/await 读取本地文本并展示 */
export async function TextFileReader() {
  const content = await readServerNotes();

  return (
    <article className="rounded-3xl border border-slate-200 bg-white p-6">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-600">
        Server Component
      </p>
      <h2 className="mt-3 text-xl font-semibold">async/await 读取本地文本</h2>
      <pre className="mt-4 overflow-x-auto whitespace-pre-wrap rounded-2xl bg-slate-50 p-4 text-sm leading-7 text-slate-700">
        {content}
      </pre>
    </article>
  );
}
