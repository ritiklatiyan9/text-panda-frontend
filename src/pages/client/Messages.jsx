import { useCallback } from "react";
import { PageHeader } from "@/components/common.jsx";
import { MessageLog } from "@/components/MessageLog.jsx";
import { api } from "@/lib/api.js";

export default function ClientMessages() {
  const fetcher = useCallback((qs) => api.client.messages(qs), []);
  return (
    <>
      <PageHeader title="Messages" description="Every SMS and OTP sent from your account." />
      <MessageLog fetcher={fetcher} />
    </>
  );
}
