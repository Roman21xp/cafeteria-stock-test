"use client";

import { Badge } from "@/components/ui/badge";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";

export function Header({ title }: { title: string }) {
  const isOnline = useOnlineStatus();

  return (
    <header className="flex items-center justify-between">
      <h1 className="text-lg font-semibold">{title}</h1>
      <Badge variant={isOnline ? "secondary" : "destructive"}>
        {isOnline ? "En línea" : "Sin conexión"}
      </Badge>
    </header>
  );
}
