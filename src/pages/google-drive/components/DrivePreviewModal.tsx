import { useEffect, useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { Modal } from "@/components/shared/Modal";
import { Button } from "@/components/ui/button";
import { toAppErrorDetails } from "@/lib/appError";
import { previewDriveFile, type DriveItem } from "@/services/googleDrive.service";

type Props = {
  item: DriveItem | null;
  canDownload: boolean;
  onClose: () => void;
  onDownload: (item: DriveItem) => void;
};

export function DrivePreviewModal({ item, canDownload, onClose, onDownload }: Props) {
  if (!item) return null;
  return (
    <Modal isOpen={!!item} onClose={onClose} title={item.name} width="4xl">
      <PreviewContent
        key={item.id}
        item={item}
        canDownload={canDownload}
        onClose={onClose}
        onDownload={onDownload}
      />
    </Modal>
  );
}

function PreviewContent({
  item,
  canDownload,
  onClose,
  onDownload,
}: {
  item: DriveItem;
  canDownload: boolean;
  onClose: () => void;
  onDownload: (item: DriveItem) => void;
}) {
  const mime = item.mimeType;
  const isText = mime === "text/plain" || mime === "text/csv";
  const [url, setUrl] = useState<string | null>(null);
  const [text, setText] = useState<string | null>(null);
  const [loading, setLoading] = useState(item.previewable);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!item.previewable) return;
    let active = true;
    let objectUrl: string | null = null;

    previewDriveFile(item.id)
      .then(async (blob) => {
        if (!active) return;
        if (isText) {
          const content = await blob.text();
          if (active) setText(content);
        } else {
          objectUrl = URL.createObjectURL(blob);
          if (active) setUrl(objectUrl);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(toAppErrorDetails(err, "Não foi possível carregar a pré-visualização.").message);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [item.id, item.previewable, isText]);

  const frame = "rounded-admin border border-brand-blue-100 dark:border-admin-border";

  return (
    <div className="space-y-4">
      {!item.previewable ? (
        <p className="rounded-admin border border-dashed border-brand-blue-100 px-4 py-10 text-center text-sm text-brand-950/70 dark:border-admin-border dark:text-white/70">
          Pré-visualização não disponível para este tipo de arquivo.
          {canDownload && (
            <>
              <br />
              Baixe o arquivo para abri-lo.
            </>
          )}
        </p>
      ) : loading ? (
        <div className="flex items-center justify-center gap-2 py-16 text-sm text-brand-950/60 dark:text-white/60">
          <Loader2 className="size-4 animate-spin" />
          Carregando pré-visualização...
        </div>
      ) : error ? (
        <p className="py-10 text-center text-sm font-medium text-red-600 dark:text-red-400">{error}</p>
      ) : isText ? (
        <pre className="max-h-[65vh] overflow-auto rounded-admin bg-brand-blue-50/50 p-4 text-left text-xs leading-5 text-brand-950 dark:bg-admin-surface-soft dark:text-white/90">
          {text ?? ""}
        </pre>
      ) : url && mime === "application/pdf" ? (
        <iframe src={url} title={item.name} className={`h-[65vh] w-full ${frame}`} />
      ) : url && mime.startsWith("video/") ? (
        <video src={url} controls className={`mx-auto max-h-[65vh] w-full ${frame}`} />
      ) : url && mime.startsWith("audio/") ? (
        <audio src={url} controls className="w-full" />
      ) : url ? (
        <img
          src={url}
          alt={item.name}
          className="mx-auto max-h-[65vh] w-auto max-w-full rounded-admin object-contain"
        />
      ) : null}

      <div className="flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onClose} className="rounded-admin">
          Fechar
        </Button>
        {canDownload && (
          <Button
            type="button"
            onClick={() => onDownload(item)}
            className="gap-2 rounded-admin bg-brand-blue text-white hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta"
          >
            <Download className="size-4" />
            Baixar
          </Button>
        )}
      </div>
    </div>
  );
}
