import { useEffect, useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { Modal } from "@/components/shared/Modal";
import { Button } from "@/components/ui/button";
import { getFilePreview } from "@/services/files.service";
import type { FileAsset } from "@/services/files.service";
import { isPreviewable, isText } from "@/lib/fileFormat";

type FilePreviewModalProps = {
  file: FileAsset | null;
  onClose: () => void;
  onDownload: (file: FileAsset) => void;
};

export function FilePreviewModal({
  file,
  onClose,
  onDownload,
}: FilePreviewModalProps) {
  if (!file) return null;

  return (
    <Modal
      isOpen={!!file}
      onClose={onClose}
      title={file.nomeExibicao}
      width="4xl"
    >
      <PreviewContent
        key={file.id}
        file={file}
        onClose={onClose}
        onDownload={onDownload}
      />
    </Modal>
  );
}

function PreviewContent({
  file,
  onClose,
  onDownload,
}: {
  file: FileAsset;
  onClose: () => void;
  onDownload: (file: FileAsset) => void;
}) {
  const previewable = isPreviewable(file.mime);
  const [url, setUrl] = useState<string | null>(null);
  const [text, setText] = useState<string | null>(null);
  const [loading, setLoading] = useState(previewable);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!previewable) return;

    let active = true;
    let objectUrl: string | null = null;

    getFilePreview(file.id)
      .then(async (blob) => {
        if (!active) return;
        if (isText(file.mime)) {
          const content = await blob.text();
          if (active) setText(content);
        } else {
          objectUrl = URL.createObjectURL(blob);
          if (active) setUrl(objectUrl);
        }
      })
      .catch(() => {
        if (active) setError("Não foi possível carregar a pré-visualização.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [file.id, file.mime, previewable]);

  return (
    <div className="space-y-4">
      {!previewable ? (
        <p className="rounded-admin border border-dashed border-brand-blue-100 px-4 py-10 text-center text-sm text-brand-950/70 dark:border-admin-border dark:text-white/70">
          Pré-visualização não disponível para este tipo de arquivo.
          <br />
          Baixe o arquivo para abri-lo.
        </p>
      ) : loading ? (
        <div className="flex items-center justify-center gap-2 py-16 text-sm text-brand-950/60 dark:text-white/60">
          <Loader2 className="size-4 animate-spin" />
          Carregando pré-visualização...
        </div>
      ) : error ? (
        <p className="py-10 text-center text-sm font-medium text-red-600 dark:text-red-400">
          {error}
        </p>
      ) : isText(file.mime) ? (
        <pre className="max-h-[65vh] overflow-auto rounded-admin bg-brand-blue-50/50 p-4 text-left text-xs leading-5 text-brand-950 dark:bg-admin-surface-soft dark:text-white/90">
          {text ?? ""}
        </pre>
      ) : url && file.mime === "application/pdf" ? (
        <iframe
          src={url}
          title={file.nomeExibicao}
          className="h-[65vh] w-full rounded-admin border border-brand-blue-100 dark:border-admin-border"
        />
      ) : url ? (
        <img
          src={url}
          alt={file.nomeExibicao}
          className="mx-auto max-h-[65vh] w-auto max-w-full rounded-admin object-contain"
        />
      ) : null}

      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="secondary"
          onClick={onClose}
          className="rounded-admin"
        >
          Fechar
        </Button>
        <Button
          type="button"
          onClick={() => onDownload(file)}
          className="gap-2 rounded-admin bg-brand-blue text-white hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta"
        >
          <Download className="size-4" />
          Baixar
        </Button>
      </div>
    </div>
  );
}
