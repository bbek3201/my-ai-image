import { FileText } from "lucide-react";

export function ResultSection({
  title,
  body,
}: {
  title: string;
  body: string;
}) {
  return (
    <div className="mt-6">
      <h3 className="flex items-center gap-2 text-base font-semibold mb-1">
        <FileText size={16} />
        {title}
      </h3>
      <p className="text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">
        {body}
      </p>
    </div>
  );
}
