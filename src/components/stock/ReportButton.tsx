"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";

export function ReportButton() {
  const isOnline = useOnlineStatus();
  const [pending, setPending] = useState(false);

  async function handleClick() {
    setPending(true);
    try {
      const res = await fetch("/api/report/pdf");
      if (!res.ok) return;

      const disposition = res.headers.get("Content-Disposition");
      const filename =
        disposition?.match(/filename="(.+)"/)?.[1] ?? "reporte.pdf";

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } finally {
      setPending(false);
    }
  }

  const disabled = !isOnline || pending;

  return (
    <Button
      type="button"
      disabled={disabled}
      onClick={handleClick}
      title={
        isOnline ? undefined : "Necesitás conexión para generar el reporte"
      }
    >
      {pending
        ? "Generando..."
        : isOnline
          ? "Generar reporte"
          : "Generar reporte (sin conexión)"}
    </Button>
  );
}
