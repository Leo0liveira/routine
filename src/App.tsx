import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Clock,
  Plus,
  Trash2,
  Pencil,
  Check,
  X,
  ArrowUp,
  ArrowDown,
  Heart,
  Sparkles,
  RotateCcw,
} from "lucide-react";

type DayKey = "seg" | "ter" | "qua" | "qui" | "sex";

type RoutineItem = {
  id: string;
  time: string;        // Ex: "07:00" ou "07:00–07:30"
  title: string;       // Ex: "Café da manhã e higiene"
  note?: string;       // Ex: "opcional", "sem limpeza pesada"
};

type RoutineByDay = Record<DayKey, RoutineItem[]>;

const STORAGE_KEY = "rotina-fofa:v1";

const dayLabels: Record<DayKey, string> = {
  seg: "Segunda",
  ter: "Terça",
  qua: "Quarta",
  qui: "Quinta",
  sex: "Sexta",
};

function uid() {
  return Math.random().toString(16).slice(2) + Date.now().toString(16);
}

const defaultData: RoutineByDay = {
  seg: [
    { id: uid(), time: "07:00", title: "Acordar" },
    { id: uid(), time: "07:00–07:30", title: "Café da manhã e higiene" },
    { id: uid(), time: "07:30–08:20", title: "Tempo livre" },
    { id: uid(), time: "08:30–13:30", title: "Trabalho" },
    { id: uid(), time: "13:30–14:00", title: "Almoço" },
    { id: uid(), time: "14:00–14:30", title: "Exercício em casa" },
    { id: uid(), time: "14:30–15:00", title: "Banho e descanso" },
    { id: uid(), time: "15:00–18:00", title: "Trabalho" },
    { id: uid(), time: "18:00–19:00", title: "Limpeza da casa" },
    { id: uid(), time: "Noite", title: "Livre / descanso" },
    { id: uid(), time: "22:00", title: "Dormir" },
  ],
  ter: [
    { id: uid(), time: "07:00", title: "Acordar" },
    { id: uid(), time: "07:00–07:30", title: "Café da manhã e higiene" },
    { id: uid(), time: "07:30–08:20", title: "Tempo livre" },
    { id: uid(), time: "08:30–13:30", title: "Trabalho" },
    { id: uid(), time: "13:30–14:15", title: "Almoço tranquilo" },
    { id: uid(), time: "14:15–15:00", title: "Descanso" },
    { id: uid(), time: "15:00–18:00", title: "Trabalho" },
    { id: uid(), time: "18:00–19:00", title: "Limpeza da casa" },
    { id: uid(), time: "Noite", title: "Livre / descanso" },
    { id: uid(), time: "22:00", title: "Dormir" },
  ],
  qua: [
    { id: uid(), time: "07:00", title: "Acordar" },
    { id: uid(), time: "07:00–07:30", title: "Café da manhã e higiene" },
    { id: uid(), time: "07:30–08:20", title: "Tempo livre" },
    { id: uid(), time: "08:30–13:30", title: "Trabalho" },
    { id: uid(), time: "13:30–14:00", title: "Almoço" },
    { id: uid(), time: "14:00–14:30", title: "Exercício em casa" },
    { id: uid(), time: "14:30–15:00", title: "Banho e descanso" },
    { id: uid(), time: "15:00–18:00", title: "Trabalho" },
    { id: uid(), time: "18:00–19:00", title: "Limpeza da casa" },
    { id: uid(), time: "Noite", title: "Livre / descanso" },
    { id: uid(), time: "22:00", title: "Dormir" },
  ],
  qui: [
    { id: uid(), time: "07:00", title: "Acordar" },
    { id: uid(), time: "07:00–07:30", title: "Café da manhã e higiene" },
    { id: uid(), time: "07:30–08:20", title: "Tempo livre" },
    { id: uid(), time: "08:30–13:30", title: "Trabalho" },
    { id: uid(), time: "13:30–14:15", title: "Almoço" },
    { id: uid(), time: "14:15–15:00", title: "Descanso", note: "sem exercício" },
    { id: uid(), time: "15:00–18:00", title: "Trabalho" },
    { id: uid(), time: "18:00", title: "Apenas o essencial", note: "sem limpeza pesada" },
    { id: uid(), time: "Noite", title: "Descanso" },
    { id: uid(), time: "22:00", title: "Dormir" },
  ],
  sex: [
    { id: uid(), time: "07:00", title: "Acordar" },
    { id: uid(), time: "07:00–07:30", title: "Café da manhã e higiene" },
    { id: uid(), time: "07:30–08:20", title: "Tempo livre" },
    { id: uid(), time: "08:30–13:30", title: "Trabalho" },
    { id: uid(), time: "13:30–14:00", title: "Almoço" },
    { id: uid(), time: "14:00–14:30", title: "Exercício em casa", note: "opcional" },
    { id: uid(), time: "15:00–18:00", title: "Trabalho" },
    { id: uid(), time: "18:00–18:30", title: "Organização rápida" },
    { id: uid(), time: "Noite", title: "Livre" },
    { id: uid(), time: "22:00", title: "Dormir" },
  ],
};

function loadRoutine(): RoutineByDay {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultData;
    const parsed = JSON.parse(raw) as RoutineByDay;
    // fallback simples caso falte alguma chave
    return { ...defaultData, ...parsed };
  } catch {
    return defaultData;
  }
}

function saveRoutine(data: RoutineByDay) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function IconPill({ children }: { children: React.ReactNode }) {
  return <span className="pill">{children}</span>;
}

export default function App() {
  const [activeDay, setActiveDay] = useState<DayKey>("seg");
  const [routine, setRoutine] = useState<RoutineByDay>(() => loadRoutine());

  // formulário de adicionar
  const [newTime, setNewTime] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [newNote, setNewNote] = useState("");

  // edição
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTime, setEditTime] = useState("");
  const [editTitle, setEditTitle] = useState("");
  const [editNote, setEditNote] = useState("");

  useEffect(() => {
    saveRoutine(routine);
  }, [routine]);

  const items = useMemo(() => routine[activeDay], [routine, activeDay]);

  function addItem() {
    const time = newTime.trim();
    const title = newTitle.trim();
    const note = newNote.trim();

    if (!time || !title) return;

    const item: RoutineItem = { id: uid(), time, title, note: note || undefined };
    setRoutine((prev) => ({
      ...prev,
      [activeDay]: [...prev[activeDay], item],
    }));

    setNewTime("");
    setNewTitle("");
    setNewNote("");
  }

  function removeItem(id: string) {
    setRoutine((prev) => ({
      ...prev,
      [activeDay]: prev[activeDay].filter((i) => i.id !== id),
    }));
    if (editingId === id) setEditingId(null);
  }

  function startEdit(item: RoutineItem) {
    setEditingId(item.id);
    setEditTime(item.time);
    setEditTitle(item.title);
    setEditNote(item.note ?? "");
  }

  function cancelEdit() {
    setEditingId(null);
    setEditTime("");
    setEditTitle("");
    setEditNote("");
  }

  function saveEdit(id: string) {
    const time = editTime.trim();
    const title = editTitle.trim();
    const note = editNote.trim();

    if (!time || !title) return;

    setRoutine((prev) => ({
      ...prev,
      [activeDay]: prev[activeDay].map((i) =>
        i.id === id ? { ...i, time, title, note: note || undefined } : i
      ),
    }));
    cancelEdit();
  }

  function move(id: string, dir: -1 | 1) {
    setRoutine((prev) => {
      const arr = [...prev[activeDay]];
      const idx = arr.findIndex((i) => i.id === id);
      if (idx < 0) return prev;

      const nextIdx = idx + dir;
      if (nextIdx < 0 || nextIdx >= arr.length) return prev;

      const tmp = arr[idx];
      arr[idx] = arr[nextIdx];
      arr[nextIdx] = tmp;

      return { ...prev, [activeDay]: arr };
    });
  }

  function resetToDefault() {
    setRoutine(defaultData);
    setEditingId(null);
  }

  return (
    <div className="page">
      <header className="header">
        <div className="brand">
          <div className="logo">
            <Heart size={18} />
          </div>
          <div>
            <h1>Rotina Fofinha</h1>
            <p>
              Um planner simples e fofo para a semana{" "}
              <span className="muted">• salva automaticamente</span>
            </p>
          </div>
        </div>

        <button className="btn ghost" onClick={resetToDefault} title="Voltar para a rotina padrão">
          <RotateCcw size={18} />
          Reset
        </button>
      </header>

      <main className="content">
        <section className="card sidebar">
          <div className="cardTitle">
            <CalendarDays size={18} />
            <span>Dias</span>
          </div>

          <div className="tabs">
            {(Object.keys(dayLabels) as DayKey[]).map((k) => (
              <button
                key={k}
                className={`tab ${activeDay === k ? "active" : ""}`}
                onClick={() => {
                  setActiveDay(k);
                  cancelEdit();
                }}
              >
                <span className="tabDot" />
                {dayLabels[k]}
              </button>
            ))}
          </div>

          <div className="hint">
            <Sparkles size={16} />
            <span>Dica: no celular, os dias viram uma barra no topo ✨</span>
          </div>
        </section>

        <section className="card main">
          <div className="cardTitle">
            <Clock size={18} />
            <span>{dayLabels[activeDay]}</span>
            <IconPill>{items.length} ações</IconPill>
          </div>

          <div className="addBox">
            <div className="field">
              <label>Horário</label>
              <input
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                placeholder='Ex: "07:00" ou "14:00–14:30"'
              />
            </div>

            <div className="field">
              <label>Ação</label>
              <input
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder='Ex: "Trabalho", "Almoço", "Descanso"...'
              />
            </div>

            <div className="field">
              <label>Obs. (opcional)</label>
              <input
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder='Ex: "opcional", "sem limpeza pesada"...'
              />
            </div>

            <button className="btn primary" onClick={addItem}>
              <Plus size={18} />
              Adicionar
            </button>
          </div>

          <div className="list">
            {items.map((item, idx) => {
              const isEditing = editingId === item.id;
              return (
                <div key={item.id} className={`row ${isEditing ? "editing" : ""}`}>
                  {!isEditing ? (
                    <>
                      <div className="rowMain">
                        <div className="time">{item.time}</div>
                        <div className="text">
                          <div className="title">{item.title}</div>
                          {item.note ? <div className="note">{item.note}</div> : null}
                        </div>
                      </div>

                      <div className="rowActions">
                        <button
                          className="iconBtn"
                          onClick={() => move(item.id, -1)}
                          disabled={idx === 0}
                          title="Subir"
                        >
                          <ArrowUp size={18} />
                        </button>
                        <button
                          className="iconBtn"
                          onClick={() => move(item.id, 1)}
                          disabled={idx === items.length - 1}
                          title="Descer"
                        >
                          <ArrowDown size={18} />
                        </button>

                        <button className="iconBtn" onClick={() => startEdit(item)} title="Editar">
                          <Pencil size={18} />
                        </button>
                        <button className="iconBtn danger" onClick={() => removeItem(item.id)} title="Remover">
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="editGrid">
                        <input value={editTime} onChange={(e) => setEditTime(e.target.value)} placeholder="Horário" />
                        <input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} placeholder="Ação" />
                        <input value={editNote} onChange={(e) => setEditNote(e.target.value)} placeholder="Obs. (opcional)" />
                      </div>

                      <div className="rowActions">
                        <button className="iconBtn ok" onClick={() => saveEdit(item.id)} title="Salvar">
                          <Check size={18} />
                        </button>
                        <button className="iconBtn" onClick={cancelEdit} title="Cancelar">
                          <X size={18} />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>

          <footer className="footer">
            <span>
              Feito com carinho <Heart size={14} className="inlineHeart" /> — edite livremente 💗
            </span>
          </footer>
        </section>
      </main>
    </div>
  );
}
