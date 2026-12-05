import * as React from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getManageSession } from "@/lib/manage/auth";
import { isDatabaseConfigured } from "@/lib/manage/db";
import { getPortfolioUrlFromHost, isManageSubdomainHost } from "@/lib/manage/host";
import { LoginForm } from "./LoginForm";

export const dynamic = "force-dynamic";

export default async function ManageLoginPage() {
  const headerList = await headers();
  const host = headerList.get("x-forwarded-host") || headerList.get("host");
  const proto = headerList.get("x-forwarded-proto");
  const isSubdomain = isManageSubdomainHost(host);
  const portfolioUrl = getPortfolioUrlFromHost(host, proto);

  const session = await getManageSession();
  if (session) {
    redirect(isSubdomain ? "/" : "/manage");
  }

  return (
    <React.Suspense fallback={null}>
      <LoginForm
        dbConfigured={isDatabaseConfigured()}
        isSubdomain={isSubdomain}
        portfolioUrl={portfolioUrl}
      />
    </React.Suspense>
  );
}
