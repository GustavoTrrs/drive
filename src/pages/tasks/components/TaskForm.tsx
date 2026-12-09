import { useEffect, useState } from "react";
import {
  Award,
  Building2,
  ClipboardList,
  FileText,
  Flag,
  Layers,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { TextEditor } from "@/components/shared/TextEditor";
import {
  AdminField,
  adminInputClasses,
  adminSelectClasses,
} from "@/pages/auth/components/AdminFormPage";
import { textLength } from "@/lib/html";
import {
  categoriesForType,
  getTaskScoringOptions,
  taskPriorities,
  type TaskPayload,
  type TaskScoringOption,
  type TaskType,
} from "@/services/tasks.service";
import type { Directorate } from "@/services/members.service";

type TaskFormProps = {
  value: TaskPayload;
  onChange: (next: TaskPayload) => void;
  tipo: TaskType;
  directorates: Directorate[];
  disabled?: boolean;
};

export function TaskForm({
  value,
  onChange,
  tipo,
  directorates,
  disabled = false,
}: TaskFormProps) {
  const categorias = categoriesForType(tipo);
  const [scoringOptions, setScoringOptions] = useState<TaskScoringOption[]>([]);
  const [defaultScoringId, setDefaultScoringId] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    getTaskScoringOptions()
      .then((data) => {
        if (!active) return;
        setScoringOptions(data.options);
        setDefaultScoringId(data.defaultId);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const defaultScoring = scoringOptions.find(
    (option) => option.id === defaultScoringId
  );

  function handleChange(field: keyof TaskPayload, next: string) {
    onChange({ ...value, [field]: next } as TaskPayload);
  }

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
      <AdminField
        icon={ClipboardList}
        label="Título"
        htmlFor="title"
        className="md:col-span-2"
      >
        <Input
          id="title"
          value={value.title}
          onChange={(event) => handleChange("title", event.target.value)}
          placeholder={
            tipo === "PROJETOS"
              ? "Ex: Criar a página do projeto"
              : "Ex: Postar no Instagram na sexta"
          }
          maxLength={160}
          disabled={disabled}
          className={adminInputClasses}
        />
      </AdminField>

      <AdminField
        icon={FileText}
        label="Descrição"
        htmlFor="description"
        className="md:col-span-2"
      >
        <TextEditor
          value={value.description}
          onChange={(description) => onChange({ ...value, description })}
          minHeight={160}
          disabled={disabled}
          variant="compact"
        />
        <span className="mt-1 block text-right text-[11px] text-brand-950/50 dark:text-white/50">
          {textLength(value.description)}/20000
        </span>
      </AdminField>

      <AdminField icon={Layers} label="Categoria" htmlFor="category">
        <select
          id="category"
          value={value.category}
          onChange={(event) => handleChange("category", event.target.value)}
          disabled={disabled}
          className={adminSelectClasses}
        >
          {categorias.map((category) => (
            <option key={category.value} value={category.value}>
              {category.path}
            </option>
          ))}
        </select>
      </AdminField>

      {tipo === "EMPRESA" && (
        <AdminField icon={Building2} label="Diretoria" htmlFor="diretoria">
          <select
            id="diretoria"
            value={value.diretoriaId ?? ""}
            onChange={(event) =>
              onChange({
                ...value,
                diretoriaId: event.target.value
                  ? Number(event.target.value)
                  : null,
              })
            }
            disabled={disabled}
            className={adminSelectClasses}
          >
            <option value="">Selecione a diretoria</option>
            {directorates.map((diretoria) => (
              <option key={diretoria.id} value={diretoria.id}>
                {diretoria.nome}
              </option>
            ))}
          </select>
        </AdminField>
      )}

      <AdminField icon={Flag} label="Prioridade" htmlFor="priority">
        <select
          id="priority"
          value={value.prioridade ?? "MEDIA"}
          onChange={(event) => handleChange("prioridade", event.target.value)}
          disabled={disabled}
          className={adminSelectClasses}
        >
          {Object.entries(taskPriorities).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </AdminField>

      <AdminField
        icon={Award}
        label="Pontuação ao concluir"
        htmlFor="scoring-type"
        className="md:col-span-2"
      >
        <select
          id="scoring-type"
          value={value.scoringTypeId ?? ""}
          onChange={(event) =>
            onChange({
              ...value,
              scoringTypeId: event.target.value
                ? Number(event.target.value)
                : null,
            })
          }
          disabled={disabled || scoringOptions.length === 0}
          className={adminSelectClasses}
        >
          <option value="">
            {defaultScoring
              ? `Padrão de Parâmetros — ${defaultScoring.basePoints} pts`
              : "Padrão de Parâmetros"}
          </option>
          {scoringOptions.map((option) => (
            <option key={option.id} value={option.id}>
              {option.name} — {option.basePoints} pts
            </option>
          ))}
        </select>
        <p className="mt-1 text-[11px] leading-4 text-brand-950/55 dark:text-white/55">
          Vale para Empresa e Projetos. Sem escolha, usa o tipo padrão de
          Parâmetros.
        </p>
      </AdminField>

      <p className="text-sm leading-6 text-brand-950/80 dark:text-white/90 md:col-span-2">
        {tipo === "PROJETOS"
          ? "A tarefa entra em “A fazer”. Projeto, repositório e issue são definidos no quadro de Projetos."
          : "A tarefa entra em “A fazer” e aparece no quadro da Empresa para a diretoria escolhida."}
      </p>
    </div>
  );
}
