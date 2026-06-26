import { useCallback } from "react";
import { PageHeader } from "@/components/common.jsx";
import { MessageLog } from "@/components/MessageLog.jsx";
import { api } from "@/lib/api.js";

export default function AdminMessages() {
  const fetcher = useCallback((qs) => api.admin.messages(qs), []);
  return (
    <>
      <PageHeader title="Message Log" description="Every message across all tenants on the platform." />
      <MessageLog fetcher={fetcher} showCompany />
    </>
  );
}
