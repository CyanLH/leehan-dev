"use client";
import { useRouter } from "next/navigation";
import { GlassSelect } from "@/components/liquid-glass/glass-select";
import { projectPath } from "@/data/site";
export function RecordPicker({
  slug,
  options,
}: {
  slug: string;
  options: { value: string; label: string }[];
}) {
  const router = useRouter();
  return (
    <div className="record-picker">
      <GlassSelect
        label="다른 프로젝트 기록"
        options={options}
        value={slug}
        tempo="quick"
        onValueChange={(next) => {
          if (next && next !== slug) router.push(projectPath(next));
        }}
      />
    </div>
  );
}
