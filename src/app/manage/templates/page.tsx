import { db } from "@/lib/manage/db";
import { requireOwner } from "@/lib/manage/auth";
import {
  TemplatesWorkspace,
  type TemplateRow,
} from "@/components/manage/templates/TemplatesWorkspace";

export const dynamic = "force-dynamic";

export default async function ManageTemplatesPage() {
  await requireOwner();

  const [rawTemplates, projects] = await Promise.all([
    db.template.findMany({ orderBy: { createdAt: "desc" } }),
    db.project.findMany({
      where: { deletedAt: null },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  const templates: TemplateRow[] = rawTemplates.map((t) => {
    let previewText = "";
    if (Array.isArray(t.bodyOrJson)) {
      previewText = t.bodyOrJson.map(String).join("\n");
    } else if (
      typeof t.bodyOrJson === "object" &&
      t.bodyOrJson !== null &&
      "body" in t.bodyOrJson
    ) {
      previewText = String((t.bodyOrJson as { body: string }).body);
    } else if (
      typeof t.bodyOrJson === "object" &&
      t.bodyOrJson !== null &&
      "terms" in t.bodyOrJson
    ) {
      previewText = String((t.bodyOrJson as { terms: string }).terms);
    } else {
      previewText = JSON.stringify(t.bodyOrJson);
    }
    return {
      id: t.id,
      kind: t.kind,
      name: t.name,
      subject: t.subject,
      previewText,
    };
  });

  return <TemplatesWorkspace templates={templates} projects={projects} />;
}
