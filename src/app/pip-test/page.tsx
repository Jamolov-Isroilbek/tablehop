"use client";

// Test: can ONE click open both the floating voice window (Document
// Picture-in-Picture) and the game in a new tab? Each button tries a
// different order. Results are listed on the page.

import { useState } from "react";

type DocPiP = {
  requestWindow: (opts?: { width?: number; height?: number }) => Promise<Window>;
  window: Window | null;
};

const GAME_URL = "https://skribbl.io/";

function getPiP(): DocPiP | undefined {
  return (window as unknown as { documentPictureInPicture?: DocPiP })
    .documentPictureInPicture;
}

function fillPiP(pip: Window, withGameButton: boolean) {
  const d = pip.document;
  d.body.style.cssText =
    "margin:0;font-family:system-ui;background:#18181b;color:#fff;display:flex;flex-direction:column;gap:8px;padding:12px";
  d.body.innerHTML = `<b>Tablehop voice</b><div style="opacity:.7;font-size:13px">Floating window opened.</div>`;
  if (withGameButton) {
    const b = d.createElement("button");
    b.textContent = "Open game";
    b.style.cssText = "padding:8px;border-radius:8px;border:0;background:#2563eb;color:#fff;font-size:14px";
    b.onclick = () => window.open(GAME_URL, "_blank");
    d.body.appendChild(b);
  }
  const back = d.createElement("button");
  back.textContent = "Back to tables";
  back.style.cssText = "padding:8px;border-radius:8px;border:0;background:#3f3f46;color:#fff;font-size:14px";
  back.onclick = () => {
    window.focus();
    pip.close();
  };
  d.body.appendChild(back);
}

export default function PipTest() {
  const [log, setLog] = useState<string[]>([]);
  const add = (s: string) => setLog((l) => [`${new Date().toLocaleTimeString()}  ${s}`, ...l]);

  function openGame(label: string) {
    const tab = window.open(GAME_URL, "_blank");
    add(`${label}: game tab ${tab ? "OPENED" : "BLOCKED"}`);
  }

  async function openPiP(label: string, withGameButton = false) {
    const api = getPiP();
    if (!api) {
      add(`${label}: floating window NOT SUPPORTED in this browser`);
      return;
    }
    try {
      const pip = await api.requestWindow({ width: 260, height: 200 });
      fillPiP(pip, withGameButton);
      add(`${label}: floating window OPENED`);
    } catch (e) {
      add(`${label}: floating window FAILED (${(e as Error).name}: ${(e as Error).message})`);
    }
  }

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-4 p-8">
      <h1 className="text-2xl font-semibold">Floating window test</h1>
      <p className="text-sm text-zinc-600">
        Close any open floating window and game tab before each try. Then tell
        Claude which lines say OPENED or BLOCKED, and your browser name.
      </p>
      <button
        className="rounded-lg bg-blue-600 p-3 text-white"
        onClick={() => {
          openGame("A (game first)");
          void openPiP("A (game first)");
        }}
      >
        A: One click, game tab first
      </button>
      <button
        className="rounded-lg bg-blue-600 p-3 text-white"
        onClick={() => {
          const p = openPiP("B (window first)");
          openGame("B (window first)");
          void p;
        }}
      >
        B: One click, floating window first
      </button>
      <button
        className="rounded-lg bg-zinc-700 p-3 text-white"
        onClick={() => void openPiP("C (two clicks)", true)}
      >
        C: Two clicks (open game from inside the floating window)
      </button>
      <ul className="rounded-lg bg-zinc-100 p-3 font-mono text-xs">
        {log.length === 0 ? <li>No results yet.</li> : log.map((l, i) => <li key={i}>{l}</li>)}
      </ul>
    </main>
  );
}
