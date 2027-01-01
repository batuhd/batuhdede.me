"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { formatDate, parseDate } from "@/lib/date";
import { api, type Row } from "./api";
import { Editor, linkClass } from "./editor";
import { Maintenance } from "./maintenance";
import type { Section } from "./sections";

interface SectionViewProps {
  section: Section;
  onDirty: (dirty: boolean) => void;
  /** Kaydedilmemiş değişiklik varsa kullanıcıya sorar. */
  canLeave: () => boolean;
}

export function SectionView({ section, onDirty, canLeave }: SectionViewProps) {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [failed, setFailed] = useState(false);
  // undefined = liste, null = yeni kayıt
  const [editing, setEditing] = useState<Row | null | undefined>(undefined);

  const load = useCallback(async () => {
    const { data, error } = await api<Row[]>("list", { table: section.table });
    setFailed(!!error);
    if (error) {
      toast.error(`Yüklenemedi: ${error}`);
      return;
    }
    const list = data ?? [];
    if (section.byDate)
      list.sort(
        (a, b) => parseDate(String(b.date)) - parseDate(String(a.date)),
      );
    setRows(list);
  }, [section]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  if (!rows) {
    return failed ? (
      <button type="button" onClick={() => void load()} className={linkClass}>
        Tekrar dene
      </button>
    ) : (
      <p className="text-muted-foreground">Yükleniyor</p>
    );
  }

  const nextOrder =
    Math.max(-1, ...rows.map((row) => Number(row.order_index) || 0)) + 1;

  if (section.single) {
    return (
      <div className="space-y-12">
        <Editor
          section={section}
          row={rows[0] ?? null}
          nextOrder={0}
          onDirty={onDirty}
          onSaved={() => void load()}
        />
        <Maintenance />
      </div>
    );
  }

  if (editing !== undefined) {
    return (
      <div className="space-y-8">
        <button
          type="button"
          onClick={() => canLeave() && setEditing(undefined)}
          className={linkClass}
        >
          ← {section.label}
        </button>
        <Editor
          section={section}
          row={editing}
          nextOrder={nextOrder}
          onDirty={onDirty}
          onSaved={() => {
            setEditing(undefined);
            void load();
          }}
        />
      </div>
    );
  }

  const titleOf = (row: Row) =>
    String(row[`${section.title}_tr`] || row[section.title] || "Başlıksız");

  const remove = async (row: Row) => {
    if (!confirm(`"${titleOf(row)}" kalıcı olarak silinsin mi?`)) return;
    const { error } = await api("delete", { table: section.table, id: row.id });
    if (error) toast.error(`Silinemedi: ${error}`);
    else toast.success("Silindi");
    void load();
  };

  const move = async (index: number, step: -1 | 1) => {
    const next = [...rows];
    [next[index], next[index + step]] = [next[index + step], next[index]];
    setRows(next);
    const { error } = await api("reorder", {
      table: section.table,
      ids: next.map((row) => row.id),
    });
    if (error) {
      toast.error(`Sıralanamadı: ${error}`);
      void load();
    }
  };

  return (
    <div>
      <button
        type="button"
        onClick={() => setEditing(null)}
        className={linkClass}
      >
        + Yeni
      </button>
      {rows.length === 0 && (
        <p className="mt-6 text-muted-foreground">Henüz kayıt yok</p>
      )}
      <ul className="mt-4">
        {rows.map((row, index) => (
          <li key={row.id} className="flex items-baseline gap-4 py-2 text-sm">
            <button
              type="button"
              onClick={() => setEditing(row)}
              className="min-w-0 flex-1 truncate text-left text-[15px] transition-opacity hover:opacity-60"
            >
              {titleOf(row)}
            </button>
            {section.byDate && (
              <span className="shrink-0 text-muted-foreground">
                {row.is_published
                  ? formatDate(String(row.date ?? ""), "tr")
                  : "Taslak"}
              </span>
            )}
            {!section.byDate && (
              <span className="shrink-0">
                <button
                  type="button"
                  aria-label={`${titleOf(row)}: yukarı taşı`}
                  disabled={index === 0}
                  onClick={() => void move(index, -1)}
                  className={`px-2 ${linkClass}`}
                >
                  ↑
                </button>
                <button
                  type="button"
                  aria-label={`${titleOf(row)}: aşağı taşı`}
                  disabled={index === rows.length - 1}
                  onClick={() => void move(index, 1)}
                  className={`px-2 ${linkClass}`}
                >
                  ↓
                </button>
              </span>
            )}
            <button
              type="button"
              aria-label={`${titleOf(row)}: sil`}
              onClick={() => void remove(row)}
              className={linkClass}
            >
              Sil
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
