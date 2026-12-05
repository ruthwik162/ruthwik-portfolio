import { db } from "@/lib/manage/db";
import { requireOwner } from "@/lib/manage/auth";
import { FilesWorkspace, type FileLinkRow } from "@/components/manage/files/FilesWorkspace";

export const dynamic = "force-dynamic";

export default async function ManageFilesPage() {
  await requireOwner();

  const [rawFiles, rawClients, projects] = await Promise.all([
    db.fileLink.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        client: { select: { name: true, company: true } },
        project: { select: { name: true } },
      },
    }),
    db.client.findMany({
      where: { deletedAt: null },
      orderBy: { name: "asc" },
      select: { id: true, name: true, company: true },
    }),
    db.project.findMany({
      where: { deletedAt: null },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  const files: FileLinkRow[] = rawFiles.map((f) => ({
    id: f.id,
    name: f.name,
    provider: f.provider,
    url: f.url,
    notes: f.notes,
    clientId: f.clientId,
    clientName: f.client ? f.client.company || f.client.name : null,
    projectId: f.projectId,
    projectName: f.project?.name ?? null,
  }));

  const clients = rawClients.map((c) => ({
    id: c.id,
    label: c.company ? `${c.company} (${c.name})` : c.name,
  }));

  return <FilesWorkspace files={files} clients={clients} projects={projects} />;
}
