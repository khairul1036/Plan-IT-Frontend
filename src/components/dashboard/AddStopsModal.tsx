"use client";

import { useEffect, useState } from "react";
import { Check, Loader2, Plus, Search } from "lucide-react";
import Modal from "@/components/ui/Modal";
import Alert from "@/components/ui/Alert";
import AttractionMedia from "@/components/ui/AttractionMedia";
import { request } from "@/lib/api/client";
import { itineraryApi } from "@/lib/api/endpoints";
import { ApiError } from "@/lib/api/client";
import { attractionImage } from "@/lib/format";
import type { Attraction } from "@/lib/types";

export default function AddStopsModal({
  open,
  onClose,
  itineraryId,
  city,
  existing,
  onAdded,
}: {
  open: boolean;
  onClose: () => void;
  itineraryId: number;
  city: string;
  existing: string[];
  onAdded: () => void;
}) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<Attraction[] | null>(null);
  const [added, setAdded] = useState<string[]>([]);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => {
      request<{ attractions: Attraction[] }>("/attractions", { query: { city, search: q.trim() || undefined, limit: 30 } })
        .then((d) => setResults(d.attractions ?? []))
        .catch(() => setResults([]));
    }, 300);
    return () => clearTimeout(t);
  }, [open, q, city]);

  async function add(a: Attraction) {
    setBusy(a.id);
    setError("");
    try {
      await itineraryApi.addAttraction(itineraryId, a.id);
      setAdded((x) => [...x, a.id]);
      onAdded();
    } catch (e) {
      if (e instanceof ApiError && e.status === 409) setAdded((x) => [...x, a.id]);
      else setError(e instanceof Error ? e.message : "Could not add this attraction.");
    } finally {
      setBusy("");
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={`Add stops in ${city}`} className="sm:max-w-2xl">
      <div className="sticky top-0 z-10 border-b border-ink/10 bg-white px-6 py-3">
        <label className="flex h-12 items-center gap-3 rounded-2xl border border-ink/15 px-4 focus-within:border-coral">
          <Search className="h-4 w-4 text-ink/40" />
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search museums, food, tours…" className="w-full bg-transparent outline-none" aria-label="Search attractions" />
        </label>
      </div>
      <div className="space-y-3 p-3 sm:p-6">
        {error && <Alert tone="error" onDismiss={() => setError("")}>{error}</Alert>}
        {!results && <p className="flex items-center gap-2 text-sm text-ink/60"><Loader2 className="h-4 w-4 animate-spin" /> Searching…</p>}
        {results?.length === 0 && <p className="text-center text-sm text-ink/60">No attractions match your search.</p>}
        {results?.map((a) => {
          const isIn = existing.includes(a.id) || added.includes(a.id);
          return (
            <div key={a.id} className="flex items-center gap-2 rounded-2xl sm:gap-4 border border-ink/10 p-3">
              <AttractionMedia src={attractionImage(a)} alt={a.name} logoFallback className="h-12 w-12 shrink-0 sm:h-16 sm:w-20 rounded-xl" sizes="80px" />
              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 text-sm font-bold text-ink">{a.name}</p>
                <p className="truncate text-sm text-ink/75">{a.category}</p>
              </div>
              {isIn ? (
                <span className="flex items-center gap-1 px-2 text-sm font-bold text-emerald-600"><Check className="h-4 w-4" /> Added</span>
              ) : (
                <button type="button" onClick={() => add(a)} disabled={busy === a.id} className="flex h-9 items-center gap-1 rounded-xl bg-coral px-3 text-sm font-bold text-white disabled:opacity-60">
                  {busy === a.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />} Add
                </button>
              )}
            </div>
          );
        })}
      </div>
    </Modal>
  );
}
