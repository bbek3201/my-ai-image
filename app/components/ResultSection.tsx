import { FileText } from "lucide-react";

// ResultSection.tsx
export function ResultSection({
  title,
  body,
}: {
  title: string;
  body: string;
}) {
  return (
    <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-6 transition-all hover:border-zinc-300">
      <h3 className="text-sm font-semibold text-zinc-500 uppercase tracking-wider mb-3">
        {title}
      </h3>
      <div className="text-zinc-800 leading-relaxed whitespace-pre-wrap">
        {body}
      </div>
    </div>
  );
}
