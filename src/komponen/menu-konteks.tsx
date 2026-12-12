'use client';
import { ContextMenu } from 'radix-ui';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

// Registri aksi (F12.4): komponen mendaftarkan aksi per jenis objek; elemen menandai dirinya dengan data-objek.
export type Objek = { jenis: string; id?: string; label?: string };
export type Aksi = { id: string; jenis: string; label: string; pintasan?: string; jalan: (o: Objek) => void; boleh?: (o: Objek) => boolean };
type Registri = { daftar: (a: Aksi[]) => () => void };
const Ctx = createContext<Registri>({ daftar: () => () => {} });

export function useAksi(aksi: Aksi[]) {
  const { daftar } = useContext(Ctx);
  useEffect(() => daftar(aksi), [daftar, aksi]);
}
export function MenuKonteks({ children }: { children: React.ReactNode }) {
  const semua = useRef(new Map<string, Aksi>());
  const [item, setItem] = useState<{ o: Objek; aksi: Aksi[] }>({ o: { jenis: 'area' }, aksi: [] });
  const daftar = useCallback((a: Aksi[]) => {
    for (const x of a) semua.current.set(x.id, x);
    return () => { for (const x of a) if (semua.current.get(x.id) === x) semua.current.delete(x.id); };
  }, []);

  const siapkan = (sasaran: EventTarget | null) => {
    const el = sasaran instanceof Element ? sasaran : null;
    const t = el?.closest<HTMLElement>('[data-objek]');
    const o: Objek = t ? { jenis: t.dataset.objek!, id: t.dataset.objekId, label: t.dataset.objekLabel } : { jenis: 'area' };
    const teks = window.getSelection()?.toString() ?? '';
    const input = el?.closest<HTMLInputElement | HTMLTextAreaElement>('input, textarea');
    const tautan = el?.closest<HTMLAnchorElement>('a[href]');
    const umum: Aksi[] = [];
    if (teks || (input && input.selectionStart !== input.selectionEnd)) {
      const isi = input ? input.value.slice(input.selectionStart ?? 0, input.selectionEnd ?? 0) : teks;
      umum.push({ id: '_salin', jenis: '*', label: 'Salin', pintasan: 'Ctrl+C', jalan: () => void navigator.clipboard.writeText(isi) });
    }
    if (input && !input.readOnly && !input.disabled) umum.push({ id: '_tempel', jenis: '*', label: 'Tempel', pintasan: 'Ctrl+V', jalan: async () => {
      const v = await navigator.clipboard.readText().catch(() => '');
      input.focus(); if (v) input.setRangeText(v, input.selectionStart ?? 0, input.selectionEnd ?? 0, 'end');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    } });
    if (tautan) umum.push({ id: '_tab', jenis: '*', label: 'Buka di tab baru', jalan: () => void window.open(tautan.href, '_blank', 'noopener') });
    const cocok = [...semua.current.values()].filter((a) => (a.jenis === o.jenis || a.jenis === '*') && (a.boleh?.(o) ?? true));
    setItem({ o, aksi: [...cocok.filter((a) => a.jenis !== '*'), ...umum, ...cocok.filter((a) => a.jenis === '*')] });
  };

  return (
    <Ctx.Provider value={useMemo(() => ({ daftar }), [daftar])}>
      <ContextMenu.Root>
        <ContextMenu.Trigger asChild onContextMenu={(e) => siapkan(e.target)} onPointerDown={(e) => { if (e.pointerType !== 'mouse') siapkan(e.target); }}>
          {/* Shift + klik kanan = menu browser; event dihentikan sebelum sampai ke pemicu Radix */}
          <div className="min-h-dvh" style={{ WebkitTouchCallout: 'none' }}>
            <div onContextMenu={(e) => { if (e.shiftKey && e.nativeEvent instanceof PointerEvent && e.nativeEvent.button === 2) e.stopPropagation(); }}>{children}</div>
          </div>
        </ContextMenu.Trigger>
        <ContextMenu.Portal>
          <ContextMenu.Content className="z-50 min-w-60 rounded-xl border border-garis-tipis bg-permukaan p-1.5 shadow-3" collisionPadding={12}>
            {item.o.label && <ContextMenu.Label className="px-3 py-1.5 text-xs font-semibold text-teks-2">{item.o.label}</ContextMenu.Label>}
            {item.aksi.map((a) => (
              <ContextMenu.Item key={a.id} onSelect={() => a.jalan(item.o)}
                className="flex min-h-10 items-center justify-between gap-6 rounded-lg px-3 text-sm outline-none data-highlighted:bg-permukaan-3">
                {a.label}{a.pintasan && <kbd className="font-sans text-xs text-teks-2">{a.pintasan}</kbd>}
              </ContextMenu.Item>
            ))}
            {!item.aksi.length && <ContextMenu.Item disabled className="px-3 py-2 text-sm text-teks-2">Tidak ada aksi di sini</ContextMenu.Item>}
          </ContextMenu.Content>
        </ContextMenu.Portal>
      </ContextMenu.Root>
    </Ctx.Provider>
  );
}
