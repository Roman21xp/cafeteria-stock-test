import { Button } from "@/components/ui/button";
import { logout } from "@/app/actions/auth";
import { Header } from "@/components/layout/Header";
import { SyncStatus } from "@/components/layout/SyncStatus";
import { SyncEngineInit } from "@/components/providers/SyncEngineInit";
import { CategoryTabs } from "@/components/stock/CategoryTabs";
import { NewRoundButton } from "@/components/stock/NewRoundButton";
import { ReportButton } from "@/components/stock/ReportButton";

export default function Home() {
  return (
    <div className="mx-auto flex w-full max-w-[480px] flex-1 flex-col gap-4 p-4">
      <SyncEngineInit />
      <Header title="Stock Cafetería" />
      <SyncStatus />
      <CategoryTabs />
      <NewRoundButton />
      <ReportButton />
      <form action={logout}>
        <Button type="submit" variant="outline" className="w-full">
          Salir
        </Button>
      </form>
    </div>
  );
}
