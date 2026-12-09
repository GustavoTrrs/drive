import { useState } from "react";
import { Plus } from "lucide-react";
import { http } from "@/services/api";
import { cn } from "@/lib/utils";

interface TagOption {
  id: number;
  nome: string;
}

interface Props {
  tags: TagOption[];
  selectedIds: number[];
  onChange: (ids: number[]) => void;
  onTagCreated?: () => void;
}

export function TagSelector({
  tags,
  selectedIds,
  onChange,
  onTagCreated,
}: Props) {
  const [newTag, setNewTag] = useState("");

  async function createTag() {
    const nome = newTag.trim();
    if (!nome) return;
    try {
      await http.post("/admin/tags", { nome });
      setNewTag("");
      onTagCreated?.();
    } catch {
      /* */
    }
  }

  function toggle(id: number) {
    if (selectedIds.includes(id)) {
      onChange(selectedIds.filter((tag) => tag !== id));
    } else {
      onChange([...selectedIds, id]);
    }
  }

  return (
    <div>
      <div className="mb-2 flex flex-wrap gap-1.5">
        {tags.length === 0 && (
          <span className="text-xs font-medium text-brand-950/80 dark:text-white/90">
            Nenhuma tag disponível
          </span>
        )}
        {tags.map((tag) => {
          const active = selectedIds.includes(tag.id);
          return (
            <button
              key={tag.id}
              type="button"
              onClick={() => toggle(tag.id)}
              className={cn(
                "rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors",
                active
                  ? "border-brand-blue bg-brand-blue text-white shadow-sm dark:border-brand-600 dark:bg-brand-700"
                  : "border-brand-blue-100 bg-brand-blue-50/60 text-brand-950 hover:border-brand-blue/40 hover:text-brand-blue dark:border-white/15 dark:bg-white/[0.06] dark:text-white/90 dark:hover:border-brand-400/60 dark:hover:text-white"
              )}
            >
              {tag.nome}
            </button>
          );
        })}
      </div>
      <div className="flex items-center gap-1.5">
        <input
          type="text"
          value={newTag}
          onChange={(event) => setNewTag(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== "Enter") return;
            event.preventDefault();
            createTag();
          }}
          placeholder="Nova tag..."
          className="h-9 w-36 rounded-md border border-brand-blue-100 bg-white px-3 text-xs text-brand-950 outline-none transition-colors placeholder:text-brand-950/50 focus:border-brand-blue focus:ring-3 focus:ring-brand-blue/20 dark:border-white/15 dark:bg-white/[0.04] dark:text-white dark:placeholder:text-brand-200/60"
        />
        <button
          type="button"
          onClick={createTag}
          aria-label="Adicionar tag"
          className="flex size-9 items-center justify-center rounded-md bg-brand-blue text-white transition-colors hover:bg-brand-blue-deep dark:bg-brand-700 dark:hover:bg-brand-600"
        >
          <Plus className="size-3.5" />
        </button>
      </div>
    </div>
  );
}
