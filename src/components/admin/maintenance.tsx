"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { api } from "./api";

/** Bakım modu anahtarı; değişiklik anında kaydedilir. */
export function Maintenance() {
  const [on, setOn] = useState<boolean | null>(null);

  useEffect(() => {
    void api<boolean>("getMaintenance").then(({ data, error }) => {
      if (error) toast.error(`Bakım modu okunamadı: ${error}`);
      else setOn(data);
    });
  }, []);

  const toggle = async (next: boolean) => {
    setOn(next);
    const { error } = await api("setMaintenance", { next });
    if (error) {
      setOn(!next);
      toast.error(`Bakım modu değişmedi: ${error}`);
    } else {
      toast.success(next ? "Bakım modu açıldı" : "Bakım modu kapatıldı");
    }
  };

  return (
    <label className="flex w-fit items-center gap-3 text-[15px]">
      <input
        type="checkbox"
        checked={!!on}
        disabled={on === null}
        onChange={(e) => void toggle(e.target.checked)}
        className="size-4 accent-foreground"
      />
      Bakım modu (ziyaretçiler siteyi göremez)
    </label>
  );
}
