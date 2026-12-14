"use client";

import { useMemo, useState } from "react";
import { Check, Search } from "lucide-react";
import Modal from "@/components/ui/Modal";
import { CATEGORY_NAMES } from "@/lib/categories";

export default function CategoryFilterModal({
  open,
  onClose,
  value,
  onSelect,
}: {
  open: boolean;
  onClose: () => void;
  value: string;
  onSelect: (category: string) => void;
}) {
  const [q, setQ] = useState("");
  const options = useMemo(
    () => ["", ...CATEGORY_NAMES].filter((c) => (c || "All Categories").toLowerCase().includes(q.toLowerCase())),
    [q],
  );

  return (
    <Modal open={open} onClose={onClose} title="Filter by Category">
      <div className="border-b border-ink/10 px-6 py-3">
        <label className="flex h-12 items-center gap-3 rounded-2xl border border-ink/15 px-4 focus-within:border-coral">
          <Search className="h-4 w-4 text-ink/40" aria-hidden />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search categories…" className="w-full bg-transparent outline-none" aria-label="Search categories" />
        </label>
      </div>
      <ul>
        {options.map((c) => {
          const selected = c === value;
          return (
            <li key={c || "all"} className="border-b border-ink/[0.07] last:border-0">
              <button
                type="button"
                onClick={() => {
                  onSelect(c);
                  onClose();
                }}
                className={`flex w-full items-center justify-between px-6 py-4 text-left text-[17px] ${selected ? "bg-coral/[0.07] font-bold text-coral" : "text-ink hover:bg-ink/[0.03]"}`}
              >
                {c || "All Categories"}
                {selected && <Check className="h-5 w-5" strokeWidth={3} />}
              </button>
            </li>
          );
        })}
      </ul>
    </Modal>
  );
}
