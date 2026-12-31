"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Pencil, Plus, Trash2 } from "lucide-react";
import type { AdminTaskPriority, AdminTaskStatus } from "@/lib/models/AdminTask";

type Task = {
  _id: string;
  title: string;
  description: string;
  dueDate: string | null;
  priority: AdminTaskPriority;
  status: AdminTaskStatus;
};

type TaskDraft = {
  title: string;
  description: string;
  dueDate: string;
  priority: AdminTaskPriority;
};

type TaskFilter = "all" | "open" | "done";

const emptyDraft: TaskDraft = { title: "", description: "", dueDate: "", priority: "normal" };
const inputClass = "w-full rounded-lg border border-ink/15 bg-white px-3 py-2 text-sm text-ink";
const priorityLabels: Record<AdminTaskPriority, string> = {
  low: "Low",
  normal: "Normal",
  high: "High",
};

function toDraft(task: Task): TaskDraft {
  return {
    title: task.title,
    description: task.description,
    dueDate: task.dueDate ? task.dueDate.slice(0, 10) : "",
    priority: task.priority,
  };
}

function formatDueDate(value: string): string {
  return new Date(`${value.slice(0, 10)}T00:00:00`).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function AdminTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [draft, setDraft] = useState<TaskDraft>(emptyDraft);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [filter, setFilter] = useState<TaskFilter>("open");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/tasks")
      .then(async (response) => {
        const data: { tasks?: Task[]; error?: string } = await response.json();
        if (!response.ok) throw new Error(data.error ?? "Unable to load tasks");
        if (active) {
          setTasks(data.tasks ?? []);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : "Unable to load tasks");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const visibleTasks = useMemo(
    () => tasks.filter((task) => filter === "all" || (filter === "done" ? task.status === "done" : task.status !== "done")),
    [filter, tasks]
  );

  async function saveTask(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const response = await fetch("/api/admin/tasks", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingId ? { id: editingId, ...draft, dueDate: draft.dueDate || null } : { ...draft, dueDate: draft.dueDate || null }),
      });
      const data: { task?: Task; error?: string } = await response.json();
      if (!response.ok || !data.task) throw new Error(data.error ?? "Unable to save task");

      setTasks((current) =>
        editingId
          ? current.map((task) => (task._id === editingId ? data.task! : task))
          : [data.task!, ...current]
      );
      setDraft(emptyDraft);
      setEditingId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save task");
    } finally {
      setSaving(false);
    }
  }

  function startEditing(task: Task) {
    setEditingId(task._id);
    setDraft(toDraft(task));
    setError(null);
  }

  function cancelEditing() {
    setEditingId(null);
    setDraft(emptyDraft);
  }

  async function updateTask(id: string, updates: Partial<Task>) {
    setError(null);
    try {
      const response = await fetch("/api/admin/tasks", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...updates }),
      });
      const data: { task?: Task; error?: string } = await response.json();
      if (!response.ok || !data.task) throw new Error(data.error ?? "Unable to update task");
      setTasks((current) => current.map((task) => (task._id === id ? data.task! : task)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update task");
    }
  }

  async function deleteTask(id: string) {
    if (!confirm("Delete this task?")) return;
    setError(null);
    try {
      const response = await fetch(`/api/admin/tasks?id=${id}`, { method: "DELETE" });
      const data: { error?: string } = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Unable to delete task");
      setTasks((current) => current.filter((task) => task._id !== id));
      if (editingId === id) cancelEditing();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete task");
    }
  }

  const openCount = tasks.filter((task) => task.status !== "done").length;
  const doneCount = tasks.length - openCount;

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-xl text-ink">Tasks</h2>
          <p className="mt-1 text-sm text-ink/60">Keep shared admin to-dos in one easy-to-find place.</p>
        </div>
        <p className="text-sm text-ink/60">{openCount} open · {doneCount} completed</p>
      </div>

      <form onSubmit={saveTask} className="mt-6 space-y-3 rounded-xl border border-ink/10 bg-white/70 p-5">
        <p className="font-display text-lg text-marina">{editingId ? "Edit task" : "Add a task"}</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            className={inputClass}
            placeholder="What needs to be done?"
            aria-label="Task title"
            maxLength={160}
            value={draft.title}
            onChange={(event) => setDraft({ ...draft, title: event.target.value })}
            required
          />
          <div className="grid grid-cols-2 gap-3">
            <label className="text-xs font-medium text-ink/60">
              Due date
              <input
                type="date"
                className={`${inputClass} mt-1`}
                value={draft.dueDate}
                onChange={(event) => setDraft({ ...draft, dueDate: event.target.value })}
              />
            </label>
            <label className="text-xs font-medium text-ink/60">
              Priority
              <select
                className={`${inputClass} mt-1`}
                value={draft.priority}
                onChange={(event) => setDraft({ ...draft, priority: event.target.value as AdminTaskPriority })}
              >
                {(["low", "normal", "high"] as const).map((priority) => (
                  <option key={priority} value={priority}>{priorityLabels[priority]}</option>
                ))}
              </select>
            </label>
          </div>
        </div>
        <textarea
          className={inputClass}
          placeholder="Notes (optional)"
          aria-label="Task notes"
          rows={2}
          maxLength={2000}
          value={draft.description}
          onChange={(event) => setDraft({ ...draft, description: event.target.value })}
        />
        <div className="flex flex-wrap gap-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-full bg-marina px-5 py-2 text-sm font-semibold text-fog disabled:opacity-50"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {saving ? "Saving…" : editingId ? "Save changes" : "Add task"}
          </button>
          {editingId && (
            <button type="button" onClick={cancelEditing} className="rounded-full border border-ink/15 px-4 py-2 text-sm font-medium text-ink/70">
              Cancel
            </button>
          )}
        </div>
      </form>

      {error && <p role="alert" className="mt-4 text-sm text-coral">{error}</p>}

      <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-full border border-ink/10 bg-white/70 p-1" aria-label="Filter tasks">
          {(["open", "all", "done"] as const).map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setFilter(value)}
              aria-pressed={filter === value}
              className={`rounded-full px-4 py-1.5 text-sm font-medium capitalize ${filter === value ? "bg-marina text-white" : "text-ink/60 hover:text-ink"}`}
            >
              {value === "open" ? "Open" : value === "done" ? "Completed" : "All"}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 space-y-3">
        {loading && <p className="text-sm text-ink/50">Loading tasks…</p>}
        {!loading && visibleTasks.length === 0 && (
          <p className="rounded-xl border border-dashed border-ink/15 px-5 py-8 text-center text-sm text-ink/50">
            {tasks.length === 0 ? "No tasks yet. Add one above to get started." : "No tasks in this view."}
          </p>
        )}
        {!loading && visibleTasks.map((task) => {
          const isOverdue = task.dueDate && task.status !== "done" && task.dueDate.slice(0, 10) < new Date().toISOString().slice(0, 10);
          return (
            <article key={task._id} className="flex flex-wrap items-start gap-3 rounded-xl border border-ink/10 bg-white/70 p-4">
              <button
                type="button"
                onClick={() => void updateTask(task._id, { status: task.status === "done" ? "todo" : "done" })}
                className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${task.status === "done" ? "border-marina bg-marina text-white" : "border-ink/25 text-transparent hover:border-marina"}`}
                aria-label={task.status === "done" ? `Reopen ${task.title}` : `Complete ${task.title}`}
              >
                <Check className="h-4 w-4" aria-hidden="true" />
              </button>
              <div className="min-w-0 flex-1">
                <h3 className={`font-semibold text-ink ${task.status === "done" ? "text-ink/45 line-through" : ""}`}>{task.title}</h3>
                {task.description && <p className="mt-1 whitespace-pre-wrap text-sm text-ink/65">{task.description}</p>}
                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                  <span className={`rounded-full px-2.5 py-1 font-medium ${task.priority === "high" ? "bg-coral/10 text-coral" : task.priority === "low" ? "bg-ink/5 text-ink/55" : "bg-marina/10 text-marina"}`}>
                    {priorityLabels[task.priority]} priority
                  </span>
                  {task.dueDate && (
                    <span className={isOverdue ? "font-medium text-coral" : "text-ink/55"}>
                      {isOverdue ? "Overdue · " : "Due "}
                      {formatDueDate(task.dueDate)}
                    </span>
                  )}
                  {task.status === "in-progress" && <span className="text-marina">In progress</span>}
                </div>
              </div>
              <div className="flex items-center gap-1">
                {task.status !== "done" && (
                  <select
                    className="rounded-lg border border-ink/10 bg-white px-2 py-1.5 text-xs text-ink/70"
                    aria-label={`Status for ${task.title}`}
                    value={task.status}
                    onChange={(event) => void updateTask(task._id, { status: event.target.value as AdminTaskStatus })}
                  >
                    <option value="todo">To do</option>
                    <option value="in-progress">In progress</option>
                  </select>
                )}
                <button type="button" onClick={() => startEditing(task)} className="rounded-lg p-2 text-ink/50 hover:bg-ink/5 hover:text-ink" aria-label={`Edit ${task.title}`}>
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                </button>
                <button type="button" onClick={() => void deleteTask(task._id)} className="rounded-lg p-2 text-ink/50 hover:bg-coral/10 hover:text-coral" aria-label={`Delete ${task.title}`}>
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
