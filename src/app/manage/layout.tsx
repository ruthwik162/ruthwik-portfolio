import type { Metadata } from "next";
import { headers } from "next/headers";
import localFont from "next/font/local";
import "./manage.css";
import { getManageSession } from "@/lib/manage/auth";
import { getManageShellData } from "@/lib/manage/shell-data";
import { getPortfolioUrlFromHost, isManageSubdomainHost } from "@/lib/manage/host";
import { ManageShell } from "@/components/manage/shell/ManageShell";

const vanga = localFont({
  src: "../../../public/fonts/Vanga.woff2",
  weight: "400",
  style: "normal",
  variable: "--font-manage-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Manage — Studio CRM",
    template: "%s · Manage",
  },
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

export const dynamic = "force-dynamic";

export default async function ManageLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const headerList = await headers();
  const host = headerList.get("x-forwarded-host") || headerList.get("host");
  const proto = headerList.get("x-forwarded-proto");
  const isSubdomain = isManageSubdomainHost(host);
  const portfolioUrl = getPortfolioUrlFromHost(host, proto);

  const session = await getManageSession();

  if (!session) {
    return (
      <div className={`${vanga.variable} manage min-h-dvh bg-[#F5F5F3] text-[#252525]`}>
        {children}
      </div>
    );
  }

  const shellData = await getManageShellData();

  return (
    <div className={`${vanga.variable} manage h-dvh w-full overflow-hidden`}>
      <ManageShell
        ownerName={session.name}
        ownerEmail={session.email}
        isSubdomain={isSubdomain}
        portfolioUrl={portfolioUrl}
        shellData={shellData}
      >
        {children}
      </ManageShell>
    </div>
  );
}
