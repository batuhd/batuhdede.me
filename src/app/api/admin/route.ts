import { createServerClient } from "@supabase/ssr";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { sanitizeUrl } from "@/lib/utils";

/**
 * Admin CRUD API'si — tüm veri erişimi sunucu tarafında.
 *
 * Güvenlik:
 *  - Oturum çerezi `httpOnly`; tarayıcıdaki JS token'ı okuyamaz, bu yüzden
 *    panel veritabanına yalnızca buradan ulaşır.
 *  - `getUser()` ile JWT sunucuda doğrulanır (çerez içeriğine güvenilmez).
 *  - Client KULLANICININ oturumu ile açılır; service-role KULLANILMAZ.
 *    Böylece RLS policy'leri aynen geçerli kalır.
 *  - Tablo adları izin listesinden geçer; istemciden serbest metin olarak alınmaz.
 */

export const runtime = "nodejs";

const table = z.enum([
  "about_me",
  "projects",
  "blogs",
  "social_links",
  "contact_emails",
]);

/** Görsel tabloları ve bağlı oldukları kolon. */
const IMAGE_PARENTS = {
  project_images: "project_id",
  blog_images: "blog_id",
} as const;
const imageTable = z.enum(["project_images", "blog_images"]);

const id = z.string().uuid();
const payload = z.record(z.unknown());
const imageUrl = z
  .string()
  .refine((url) => sanitizeUrl(url) === url, "Geçersiz görsel URL'si");

const opSchema = z.discriminatedUnion("op", [
  z.object({ op: z.literal("list"), table }),
  z.object({ op: z.literal("create"), table, payload }),
  z.object({ op: z.literal("update"), table, id, payload }),
  z.object({ op: z.literal("delete"), table, id }),
  z.object({ op: z.literal("reorder"), table, ids: z.array(id).max(500) }),
  z.object({ op: z.literal("getImages"), table: imageTable, parentId: id }),
  z.object({
    op: z.literal("setImages"),
    table: imageTable,
    parentId: id,
    urls: z.array(imageUrl).max(100),
  }),
  z.object({ op: z.literal("getMaintenance") }),
  z.object({ op: z.literal("setMaintenance"), next: z.boolean() }),
]);

type Op = z.infer<typeof opSchema>;

async function requireUser() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;

  const cookieStore = await cookies();
  const sb = createServerClient(url, key, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      // Uzun yazı düzenlerken token yenilenir; yeni token çereze yazılmazsa
      // sonraki kayıt 401 alır ve yazı kaybolur.
      setAll: (items) =>
        items.forEach(({ name, value, options }) =>
          cookieStore.set(name, value, options),
        ),
    },
    cookieOptions: {
      path: "/",
      sameSite: "lax",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
    },
  });

  const {
    data: { user },
  } = await sb.auth.getUser();
  return user ? { sb, user } : null;
}

const unauthorized = () =>
  NextResponse.json(
    { error: { code: "401", message: "Yetkisiz" } },
    { status: 401 },
  );

export async function GET() {
  const session = await requireUser();
  if (!session) return unauthorized();
  return NextResponse.json({ user: { email: session.user.email ?? null } });
}

export async function POST(request: Request) {
  const session = await requireUser();
  if (!session) return unauthorized();

  const parsed = opSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    const message = parsed.error.issues.map((i) => i.message).join(", ");
    return NextResponse.json(
      { error: { code: "400", message: `Geçersiz istek: ${message}` } },
      { status: 400 },
    );
  }

  const op = parsed.data;
  try {
    const data = await execute(session.sb, op);
    // Değişiklik sitede 60 sn beklemeden görünsün.
    if (!["list", "getImages", "getMaintenance"].includes(op.op)) {
      revalidatePath("/", "layout");
    }
    return NextResponse.json({ data: data ?? null });
  } catch (err) {
    // `describeError()` Postgres/PostgREST kodlarına bakar; aynen taşınır.
    const e = (err ?? {}) as { code?: string; message?: string };
    return NextResponse.json(
      {
        error: {
          code: e.code ?? "500",
          message: e.message ?? "Bilinmeyen sunucu hatası",
        },
      },
      { status: 500 },
    );
  }
}

type Sb = NonNullable<Awaited<ReturnType<typeof requireUser>>>["sb"];

async function execute(sb: Sb, op: Op): Promise<unknown> {
  switch (op.op) {
    case "list": {
      // about_me tek satırdır ve order_index kolonu yoktur.
      const column = op.table === "about_me" ? "created_at" : "order_index";
      const { data } = await sb
        .from(op.table)
        .select("*")
        .order(column, { ascending: true })
        .throwOnError();
      return data;
    }

    case "create": {
      const { data } = await sb
        .from(op.table)
        .insert(op.payload)
        .select()
        .single()
        .throwOnError();
      return data;
    }

    case "update": {
      const { data } = await sb
        .from(op.table)
        .update(op.payload)
        .eq("id", op.id)
        .select()
        .single()
        .throwOnError();
      return data;
    }

    case "delete": {
      // `.single()`: RLS silmeyi sessizce engellerse hata döner.
      await sb
        .from(op.table)
        .delete()
        .eq("id", op.id)
        .select()
        .single()
        .throwOnError();
      return null;
    }

    case "reorder": {
      for (const [index, rowId] of op.ids.entries()) {
        await sb
          .from(op.table)
          .update({ order_index: index })
          .eq("id", rowId)
          .throwOnError();
      }
      return null;
    }

    case "getImages": {
      const { data } = await sb
        .from(op.table)
        .select("image_url")
        .eq(IMAGE_PARENTS[op.table], op.parentId)
        .order("order_index", { ascending: true })
        .throwOnError();
      return (data ?? []).map((row) => row.image_url);
    }

    case "setImages": {
      const parent = IMAGE_PARENTS[op.table];
      const { data } = await sb
        .from(op.table)
        .select("id, image_url")
        .eq(parent, op.parentId)
        .throwOnError();
      const remaining = [...(data ?? [])];

      // Önce ekle/güncelle, en son sil: yarıda kalırsa görsel kaybolmaz.
      for (const [index, url] of op.urls.entries()) {
        const found = remaining.findIndex((row) => row.image_url === url);
        if (found >= 0) {
          const [row] = remaining.splice(found, 1);
          await sb
            .from(op.table)
            .update({ order_index: index })
            .eq("id", row.id)
            .throwOnError();
        } else {
          await sb
            .from(op.table)
            .insert({
              [parent]: op.parentId,
              image_url: url,
              order_index: index,
            })
            .throwOnError();
        }
      }
      if (remaining.length > 0) {
        await sb
          .from(op.table)
          .delete()
          .in(
            "id",
            remaining.map((row) => row.id),
          )
          .throwOnError();
      }
      return null;
    }

    // Bakım modu açık = section_order içinde `maintenance_mode` satırı var.
    case "getMaintenance": {
      const { data } = await sb
        .from("section_order")
        .select("section_id")
        .eq("section_id", "maintenance_mode")
        .maybeSingle()
        .throwOnError();
      return !!data;
    }

    case "setMaintenance": {
      await sb
        .from("section_order")
        .delete()
        .eq("section_id", "maintenance_mode")
        .throwOnError();
      if (op.next) {
        await sb
          .from("section_order")
          .insert({ section_id: "maintenance_mode", order_index: -1 })
          .throwOnError();
      }
      return null;
    }
  }
}
