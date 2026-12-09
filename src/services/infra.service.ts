import { http } from "./api";

export const infraEnvironments = {
  PRODUCAO: "Produção",
  HOMOLOGACAO: "Homologação",
  DESENVOLVIMENTO: "Desenvolvimento",
} as const;

export const infraServerStatuses = {
  ATIVO: "Ativo",
  INATIVO: "Inativo",
} as const;

export type InfraEnvironment = keyof typeof infraEnvironments;
export type InfraServerStatus = keyof typeof infraServerStatuses;

export type InfraInventoryContainer = {
  nome: string;
  imagem: string;
  status: string;
  redes: string[] | null;
  volumes: string[] | null;
};

export type InfraInventoryVolume = {
  nome: string;
  driver: string;
};

export type InfraInventoryService = {
  nome: string;
  descricao: string;
};

export type InfraInventoryProject = {
  caminho: string;
  tipo: string;
};

export type InfraInventory = {
  hostname: string | null;
  sistemaOperacional: string | null;
  kernel: string | null;
  coletadoEm: string;
  containers: InfraInventoryContainer[];
  servicos: InfraInventoryService[];
  projetos: InfraInventoryProject[];
  volumes: InfraInventoryVolume[] | null;
};

export type InfraServer = {
  id: number;
  nome: string;
  host: string;
  porta: number;
  usuario: string;
  ambiente: InfraEnvironment;
  status: InfraServerStatus;
  temChave: boolean;
  chaveFingerprint: string | null;
  hostKeyFingerprint: string | null;
  hostKeyConfirmado: boolean;
  hostKeyConfirmadoEm: string | null;
  ultimoTesteEm: string | null;
  ultimoTesteOk: boolean | null;
  ultimoTesteMensagem: string | null;
  ultimaLatenciaMs: number | null;
  inventarioEm: string | null;
  observacoes: string | null;
  createdAt: string;
  updatedAt: string | null;
  inventario: InfraInventory | null;
};

export type InfraServerPayload = {
  nome: string;
  host: string;
  porta: number;
  usuario: string;
  ambiente: InfraEnvironment;
  status: InfraServerStatus;
  chavePrivada: string;
  observacoes: string;
};

export type InfraConnectionTest = {
  ok: boolean;
  mensagem: string;
  latenciaMs: number;
  hostKeyFingerprint: string | null;
  hostKeyConhecido: boolean;
  hostKeyConfirmado: boolean;
  hostKeyDivergente: boolean;
  sistemaOperacional: string | null;
  hostname: string | null;
};

export type DbConnectionMode = "NATIVO" | "CONTAINER";

export type ServerDatabase = {
  id: number;
  serverId: number;
  projectId: number | null;
  projectNome: string | null;
  modo: DbConnectionMode;
  containerName: string | null;
  nome: string;
  dbName: string;
  dbUser: string;
  dbHost: string;
  dbPort: number;
  ativo: boolean;
  retentionCount: number;
  scheduleEnabled: boolean;
  scheduleDow: number;
  scheduleHour: number;
  scheduleMinute: number;
  nextRunAt: string | null;
  observacoes: string | null;
  ultimoDumpEm: string | null;
  ultimoDumpOk: boolean | null;
  ultimoDumpMensagem: string | null;
  ultimoDumpTamanhoBytes: number | null;
  createdAt: string;
  updatedAt: string | null;
};

export type ServerDatabasePayload = {
  projectId: number | null;
  modo: DbConnectionMode;
  containerName: string;
  nome: string;
  dbName: string;
  dbUser: string;
  dbHost: string;
  dbPort: number;
  ativo: boolean;
  retentionCount: number;
  scheduleEnabled: boolean;
  scheduleDow: number;
  scheduleHour: number;
  scheduleMinute: number;
  observacoes: string;
};

export type DbDumpStatus = "EM_ANDAMENTO" | "SUCESSO" | "FALHA";
export type DumpTrigger = "MANUAL" | "AGENDADO";

export type DbDumpRun = {
  id: number;
  databaseId: number;
  databaseNome: string;
  status: DbDumpStatus;
  triggeredBy: DumpTrigger;
  startedAt: string;
  finishedAt: string | null;
  durationMs: number | null;
  sizeBytes: number | null;
  checksumSha256: string | null;
  errorMessage: string | null;
  fileName: string | null;
};

export async function getInfraServers() {
  const res = await http.get<InfraServer[]>("/admin/infra/servers");
  return res.data;
}

export async function getInfraServer(id: number) {
  const res = await http.get<InfraServer>(`/admin/infra/servers/${id}`);
  return res.data;
}

export async function createInfraServer(payload: InfraServerPayload) {
  const res = await http.post<InfraServer>("/admin/infra/servers", payload);
  return res.data;
}

export async function updateInfraServer(
  id: number,
  payload: InfraServerPayload
) {
  const res = await http.put<InfraServer>(
    `/admin/infra/servers/${id}`,
    payload
  );
  return res.data;
}

export async function deleteInfraServer(id: number) {
  await http.delete(`/admin/infra/servers/${id}`);
}

export async function testInfraServer(id: number) {
  const res = await http.post<InfraConnectionTest>(
    `/admin/infra/servers/${id}/test`
  );
  return res.data;
}

export async function confirmInfraHostKey(id: number, fingerprint: string) {
  const res = await http.post<InfraServer>(
    `/admin/infra/servers/${id}/host-key/confirm`,
    { fingerprint }
  );
  return res.data;
}

export async function collectInfraInventory(id: number) {
  const res = await http.post<InfraInventory>(
    `/admin/infra/servers/${id}/inventory`
  );
  return res.data;
}

export type InfraDumpTarget = {
  nome: string;
  imagem: string;
  bancos: string[];
};

export type ServerMetrics = {
  coletadoEm: string;
  latenciaMs: number;
  memoria: {
    totalBytes: number;
    usadoBytes: number;
    disponivelBytes: number;
    cacheBytes: number;
    swapTotalBytes: number;
    swapUsadoBytes: number;
  };
  discos: Array<{
    ponto: string;
    sistemaArquivos: string;
    totalBytes: number;
    usadoBytes: number;
    disponivelBytes: number;
    percentual: number;
    inodesPercentual: number | null;
  }>;
  cpu: {
    nucleos: number;
    usoPercentual: number;
    iowaitPercentual: number;
    carga1: number;
    carga5: number;
    carga15: number;
  };
  uptimeSegundos: number;
  docker: {
    containersEmExecucao: number;
    imagensBytes: number | null;
    containersBytes: number | null;
    volumesBytes: number | null;
    cacheBuildBytes: number | null;
    discoDisponivel: boolean;
  };
};

export type InfraSetupSituacao = "OK" | "DESATUALIZADO" | "AUSENTE";

export type InfraSetupScript = {
  nome: string;
  hashEmbarcado: string;
  hashInstalado: string | null;
  situacao: InfraSetupSituacao;
};

export type InfraSetupStatus = {
  verificadoEm: string;
  sudoersOk: boolean;
  sudoAdministrativo: boolean;
  scripts: InfraSetupScript[];
};

export type InfraBootstrapToken = {
  token: string;
  comando: string;
  expiraEm: string;
};

export type InfraInstallResult = {
  ok: boolean;
  mensagem: string;
};

export async function getSetupStatus(serverId: number) {
  const res = await http.get<InfraSetupStatus>(
    `/admin/infra/servers/${serverId}/setup-status`
  );
  return res.data;
}

export async function createBootstrapToken(serverId: number) {
  const res = await http.post<InfraBootstrapToken>(
    `/admin/infra/servers/${serverId}/bootstrap-token`
  );
  return res.data;
}

export async function installServerScripts(serverId: number, senhaRoot: string) {
  const res = await http.post<InfraInstallResult>(
    `/admin/infra/servers/${serverId}/install-scripts`,
    { senhaRoot }
  );
  return res.data;
}

export async function getServerMetrics(serverId: number) {
  const res = await http.get<ServerMetrics>(
    `/admin/infra/servers/${serverId}/metrics`
  );
  return res.data;
}

export async function getServerPublicKey(serverId: number) {
  const res = await http.get<{ publicKey: string }>(
    `/admin/infra/servers/${serverId}/public-key`
  );
  return res.data.publicKey;
}

export async function downloadSetupScript(nome: string) {
  const res = await http.get<Blob>(`/admin/infra/setup-scripts/${nome}`, {
    responseType: "blob",
  });
  const url = URL.createObjectURL(res.data);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = nome;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export async function discoverDumpTargets(serverId: number) {
  const res = await http.post<{ containers: InfraDumpTarget[] }>(
    `/admin/infra/servers/${serverId}/dump-targets`
  );
  return res.data.containers;
}

export async function getServerDatabases(serverId: number) {
  const res = await http.get<ServerDatabase[]>(
    `/admin/infra/servers/${serverId}/databases`
  );
  return res.data;
}

export async function createServerDatabase(
  serverId: number,
  payload: ServerDatabasePayload
) {
  const res = await http.post<ServerDatabase>(
    `/admin/infra/servers/${serverId}/databases`,
    payload
  );
  return res.data;
}

export async function updateServerDatabase(
  id: number,
  payload: ServerDatabasePayload
) {
  const res = await http.put<ServerDatabase>(
    `/admin/infra/databases/${id}`,
    payload
  );
  return res.data;
}

export async function deleteServerDatabase(id: number) {
  await http.delete(`/admin/infra/databases/${id}`);
}

export async function startDatabaseDump(id: number) {
  const res = await http.post<DbDumpRun>(
    `/admin/infra/databases/${id}/dump`
  );
  return res.data;
}

export async function getDatabaseRuns(id: number) {
  const res = await http.get<DbDumpRun[]>(
    `/admin/infra/databases/${id}/runs`
  );
  return res.data;
}

export async function getDumpRun(runId: number) {
  const res = await http.get<DbDumpRun>(`/admin/infra/dumps/${runId}`);
  return res.data;
}

export async function downloadDump(
  runId: number,
  fileName?: string | null
) {
  const res = await http.get<Blob>(
    `/admin/infra/dumps/${runId}/download`,
    { responseType: "blob" }
  );
  const url = URL.createObjectURL(res.data);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName || `dump-${runId}.dump`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
