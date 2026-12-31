import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import {
  BarChart3,
  CalendarDays,
  Cloud,
  Crown,
  History,
  Minus,
  Pencil,
  Plus,
  Trash2,
  Trophy,
} from "lucide-react";
import { AppDetails, GlobalStyle } from "./components/details/AppDetails";
import { createStore, type Store } from "./lib/store";
import { t } from "./lib/i18n";
import type { Entry, Lang } from "./lib/types";

const todayISO = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
};

const shiftISO = (iso: string, days: number) => {
  const d = new Date(`${iso}T12:00:00`);
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export default function App() {
  const [lang, setLang] = useState<Lang>(
    () => (localStorage.getItem("canmaster:lang") as Lang) || "pt",
  );
  const [name, setName] = useState(() => localStorage.getItem("canmaster:name") ?? "");
  const [nameInput, setNameInput] = useState("");
  const [entries, setEntries] = useState<Entry[]>([]);
  const [mode, setMode] = useState<"loading" | "firebase" | "error">("loading");
  const [dbError, setDbError] = useState("");
  const [date, setDate] = useState(todayISO());
  const [quantity, setQuantity] = useState("1");
  // The store is created once, synchronously. If the build has no
  // Firebase config this throws here and the error state shows the
  // cause - there is no null store and no local fallback.
  const [storeInit] = useState<{ store: Store } | { error: Error }>(() => {
    try {
      return { store: createStore() };
    } catch (error) {
      return { error: error instanceof Error ? error : new Error(String(error)) };
    }
  });
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const confettiDone = useRef(false);
  const dict = t(lang);
  const year = new Date().getFullYear();
  const monthPrefix = todayISO().slice(0, 7);

  useEffect(() => {
    if ("error" in storeInit) {
      setMode("error");
      setDbError(storeInit.error.message);
      toast.error(`${dict.dbError}: ${storeInit.error.message}`);
      return;
    }
    // Screen numbers come only from server-confirmed Firestore documents.
    return storeInit.store.subscribe(
      (list) => {
        setEntries(list);
        setLoaded(true);
        setMode("firebase");
        setDbError("");
      },
      (error) => {
        setMode("error");
        setDbError(error.message);
        toast.error(`${dict.dbError}: ${error.message}`);
      },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storeInit]);

  const mine = useMemo(
    () => entries.filter((e) => e.name.toLowerCase() === name.toLowerCase()),
    [entries, name],
  );

  const sum = (list: Entry[]) => list.reduce((acc, e) => acc + e.count, 0);
  const todayCount = sum(mine.filter((e) => e.date === todayISO()));
  const monthCount = sum(mine.filter((e) => e.date.startsWith(monthPrefix)));
  const yearCount = sum(mine.filter((e) => e.date.startsWith(String(year))));
  // Group first: everyone sees the whole group, saved in Firestore.
  const groupToday = sum(entries.filter((e) => e.date === todayISO()));
  const groupMonth = sum(entries.filter((e) => e.date.startsWith(monthPrefix)));
  const groupYear = sum(entries.filter((e) => e.date.startsWith(String(year))));
  const peopleCount = new Set(entries.map((e) => e.name.toLowerCase())).size;

  // 1000 cans in the year: confetti falls on every page load.
  useEffect(() => {
    if (!loaded || confettiDone.current || groupYear < 1000) return;
    confettiDone.current = true;
    const canvas = document.createElement("canvas");
    canvas.style.cssText =
      "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999";
    document.body.appendChild(canvas);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const colors = ["#76ff03", "#9d00ff", "#ffffff", "#ffd600"];
    const pieces = Array.from({ length: 180 }, () => ({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * canvas.height * 0.5,
      w: 6 + Math.random() * 6,
      h: 8 + Math.random() * 8,
      vy: 2 + Math.random() * 3,
      vx: -1.5 + Math.random() * 3,
      rot: Math.random() * Math.PI,
      vr: -0.1 + Math.random() * 0.2,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));
    let frames = 0;
    let raf = 0;
    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces.forEach((piece) => {
        piece.y += piece.vy;
        piece.x += piece.vx;
        piece.rot += piece.vr;
        ctx.save();
        ctx.translate(piece.x, piece.y);
        ctx.rotate(piece.rot);
        ctx.fillStyle = piece.color;
        ctx.fillRect(-piece.w / 2, -piece.h / 2, piece.w, piece.h);
        ctx.restore();
      });
      frames += 1;
      if (frames < 360) raf = requestAnimationFrame(tick);
      else canvas.remove();
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      canvas.remove();
    };
  }, [loaded, groupYear]);

  const last14 = useMemo(() => {
    const days = Array.from({ length: 14 }, (_, i) => shiftISO(todayISO(), i - 13));
    return days.map((day) => ({
      day,
      count: sum(entries.filter((e) => e.date === day)),
    }));
  }, [entries]);

  const months = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => {
        const prefix = `${year}-${String(i + 1).padStart(2, "0")}`;
        return { month: i, count: sum(entries.filter((e) => e.date.startsWith(prefix))) };
      }),
    [entries, year],
  );

  const ranking = (prefix: string) => {
    const byName = new Map<string, number>();
    entries
      .filter((e) => e.date.startsWith(prefix))
      .forEach((e) => byName.set(e.name, (byName.get(e.name) ?? 0) + e.count));
    return [...byName.entries()]
      .map(([person, total]) => ({ person, total }))
      .sort((a, b) => b.total - a.total);
  };
  const yearRanking = ranking(String(year));
  const monthRanking = ranking(monthPrefix);
  const bestDay = mine.reduce((max, e) => Math.max(max, e.count), 0);
  const dayOfYear = Math.max(
    1,
    Math.floor((Date.now() - new Date(year, 0, 0).getTime()) / 86400000),
  );

  // Every write goes through the CRUD and only counts once Firestore
  // confirms it; the listener then repaints the screen from the bank.
  // On failure the toast shows the cause and nothing on screen changes.
  const runWrite = async (write: (store: Store) => Promise<void>, ok: string) => {
    if ("error" in storeInit) {
      toast.error(`${dict.dbError}: ${storeInit.error.message}`);
      return;
    }
    setSaving(true);
    try {
      await write(storeInit.store);
      toast.success(ok);
    } catch (error) {
      toast.error(
        `${dict.dbError}: ${error instanceof Error ? error.message : String(error)}`,
      );
    } finally {
      setSaving(false);
    }
  };

  const addOne = () => {
    if (!name.trim()) {
      toast.error(dict.invalid);
      return;
    }
    // Atomic increment on the document - never todayCount + 1 from
    // screen state, which overwrote the bank with a stale value.
    runWrite((store) => store.incrementEntry(name, todayISO()), dict.saved);
  };

  const removeOne = () => {
    if (!name.trim() || todayCount < 1) return;
    runWrite(
      (store) => store.incrementEntry(name, todayISO(), -1),
      dict.removedOne,
    );
  };

  const save = (entryDate: string, count: number) => {
    if (!name.trim() || !entryDate || !Number.isFinite(count) || count < 1) {
      toast.error(dict.invalid);
      return;
    }
    runWrite((store) => store.setEntry(name, entryDate, count), dict.saved);
  };

  const remove = (id: string) => {
    runWrite((store) => store.removeEntry(id), dict.removed);
  };

  const toggleLang = () => {
    const next: Lang = lang === "pt" ? "en" : "pt";
    setLang(next);
    localStorage.setItem("canmaster:lang", next);
  };

  if (!name) {
    return (
      <AppDetails>
        <GlobalStyle />
        <div className="onboard">
          <img src="/logo.svg" alt="CanMaster" />
          <h1>
            Can<span>Master</span>
          </h1>
          <p>{dict.tagline}</p>
          <form
            onSubmit={(ev) => {
              ev.preventDefault();
              const first = nameInput.trim().split(/\s+/)[0];
              if (!first) return;
              localStorage.setItem("canmaster:name", first);
              setName(first);
            }}
          >
            <input
              value={nameInput}
              onChange={(ev) => setNameInput(ev.target.value)}
              placeholder={dict.yourName}
              autoFocus
              maxLength={30}
            />
            <button type="submit">{dict.start}</button>
          </form>
          <p>{dict.nameHint}</p>
          <button type="button" onClick={toggleLang} style={{ background: "none", border: "none", color: "var(--muted)", cursor: "pointer", fontWeight: 700 }}>
            {lang === "pt" ? "EN" : "PT"}
          </button>
        </div>
      </AppDetails>
    );
  }

  const monthNames = new Intl.DateTimeFormat(lang === "pt" ? "pt-BR" : "en-US", {
    month: "short",
  });
  const maxDay = Math.max(1, ...last14.map((d) => d.count));
  const maxMonth = Math.max(1, ...months.map((m) => m.count));
  const maxRank = Math.max(1, ...yearRanking.map((r) => r.total));
  const maxRankMonth = Math.max(1, ...monthRanking.map((r) => r.total));

  const rankingList = (list: typeof yearRanking, max: number) => (
    <ol className="ranking">
      {list.map((row, i) => (
        <li key={row.person}>
          <span className="pos">{i + 1}</span>
          <div className="who">
            <b>
              {row.person}
              {row.person.toLowerCase() === name.toLowerCase() ? ` (${dict.you})` : ""}
            </b>
            <div className="track">
              <div className="fill" style={{ width: `${(row.total / max) * 100}%` }} />
            </div>
          </div>
          <span className="total">{row.total}</span>
        </li>
      ))}
      {list.length === 0 && <li className="empty">{dict.noEntries}</li>}
    </ol>
  );

  return (
    <AppDetails>
      <GlobalStyle />
      <header>
        <img src="/logo.svg" alt="CanMaster" />
        <h1>
          Can<span>Master</span>
        </h1>
        <div className="spacer" />
        <button type="button" onClick={toggleLang}>
          {lang === "pt" ? "EN" : "PT"}
        </button>
      </header>
      <p className="tagline">
        {name} - {dict.tagline}
      </p>
      <p className="mode">
        <Cloud size={15} />
        {mode === "loading"
          ? dict.connecting
          : mode === "firebase"
            ? dict.synced
            : `${dict.dbError}: ${dbError}`}
      </p>

      <section className="group-hero">
        <small>{dict.groupYear} - {year}</small>
        <strong>{groupYear}</strong>
        <span className="unit">{dict.cans}</span>
        <div className="group-chips">
          <div>
            <b>{groupMonth}</b>
            <small>{dict.heroMonth}</small>
          </div>
          <div>
            <b>{groupToday}</b>
            <small>{dict.heroToday}</small>
          </div>
          <div>
            <b>{peopleCount}</b>
            <small>{dict.heroPeople}</small>
          </div>
        </div>
      </section>

      <section>
        <h2>
          <Trophy size={16} /> {dict.monthlyBalances}
        </h2>
        {rankingList(monthRanking, maxRankMonth)}
      </section>

      <section className="stats personal">
        <div>
          <small>
            {dict.yourBalance} - {dict.today}
          </small>
          <strong>{todayCount}</strong>
          <span>{dict.cans}</span>
        </div>
        <div>
          <small>
            {dict.yourBalance} - {dict.thisMonth}
          </small>
          <strong>{monthCount}</strong>
          <span>{dict.cans}</span>
        </div>
        <div>
          <small>
            {dict.yourBalance} - {dict.thisYear} ({year})
          </small>
          <strong>{yearCount}</strong>
          <span>{dict.cans}</span>
        </div>
      </section>

      <div className="add-row">
        <button
          type="button"
          className="big-add"
          disabled={saving}
          onClick={addOne}
        >
          <Plus size={24} /> {dict.addOne}
        </button>
        <button
          type="button"
          className="big-remove"
          disabled={saving || todayCount < 1}
          onClick={removeOne}
        >
          <Minus size={24} /> {dict.removeOne}
        </button>
      </div>

      <section>
        <h2>
          <CalendarDays size={16} /> {dict.logEntry}
        </h2>
        <form
          className="row"
          onSubmit={(ev) => {
            ev.preventDefault();
            save(date, Number(quantity));
          }}
        >
          <label>
            {dict.date}
            <input
              type="date"
              value={date}
              max={todayISO()}
              onChange={(ev) => setDate(ev.target.value)}
              required
            />
          </label>
          <label>
            {dict.quantity}
            <input
              type="number"
              min={1}
              max={999}
              value={quantity}
              onChange={(ev) => setQuantity(ev.target.value)}
              required
            />
          </label>
          <button type="submit" disabled={saving}>{dict.save}</button>
        </form>
      </section>

      <section>
        <h2>
          <BarChart3 size={16} /> {dict.groupLast14}
        </h2>
        <div className="chart">
          {last14.map(({ day, count }) => (
            <figure key={day} title={`${day}: ${count}`}>
              <span className="value">{count || ""}</span>
              <div
                className="bar"
                style={{ height: `${Math.max(3, (count / maxDay) * 82)}%` }}
              />
              <figcaption>{day.slice(8)}/{day.slice(5, 7)}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section>
        <h2>
          <BarChart3 size={16} /> {dict.groupMonths} - {year}
        </h2>
        <div className="chart">
          {months.map(({ month, count }) => (
            <figure key={month}>
              <span className="value">{count || ""}</span>
              <div
                className="bar purple"
                style={{ height: `${Math.max(3, (count / maxMonth) * 82)}%` }}
              />
              <figcaption>
                {monthNames.format(new Date(year, month, 1)).replace(".", "")}
              </figcaption>
            </figure>
          ))}
        </div>
        <p className="mode" style={{ marginTop: 16, marginBottom: 0 }}>
          {dict.avgDay}: {(yearCount / dayOfYear).toFixed(2)} - {dict.bestDay}: {bestDay} -{" "}
          {dict.totalGroup}: {groupYear}
        </p>
      </section>

      <section>
        <h2>
          <Crown size={16} /> {dict.ranking} - {year}
        </h2>
        {rankingList(yearRanking, maxRank)}
      </section>

      <section>
        <h2>
          <History size={16} /> {dict.history}
        </h2>
        {mine.length === 0 ? (
          <p className="empty">{dict.noEntries}</p>
        ) : (
          <ul className="history">
            {[...mine]
              .sort((a, b) => b.date.localeCompare(a.date))
              .slice(0, 60)
              .map((entry) => (
                <li key={entry.id}>
                  <span className="when">
                    {entry.date.slice(8)}/{entry.date.slice(5, 7)}/{entry.date.slice(0, 4)}
                  </span>
                  <span className="how">
                    {entry.count} {dict.cans}
                  </span>
                  <div className="spacer" />
                  <button
                    type="button"
                    title={dict.edit}
                    onClick={() => {
                      setDate(entry.date);
                      setQuantity(String(entry.count));
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    type="button"
                    title={dict.remove}
                    disabled={saving}
                    onClick={() => remove(entry.id)}
                  >
                    <Trash2 size={15} />
                  </button>
                </li>
              ))}
          </ul>
        )}
      </section>

      <footer>
        CanMaster -{" "}
        <button
          type="button"
          onClick={() => {
            localStorage.removeItem("canmaster:name");
            setName("");
          }}
        >
          {dict.changeName}
        </button>
      </footer>
    </AppDetails>
  );
}
