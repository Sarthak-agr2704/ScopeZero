import { useState } from 'react';
import {
  Check,
  Copy,
  Crosshair,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useScopeZeroStore } from '../../store/useScopeZeroStore';
import { formatDeliverablesAsText } from '../../engine/checklistGenerator';
import { copyToClipboard } from '../../utils/clipboard';
import { CATEGORY_LABELS } from '../../types/analysis';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { cn } from '../../utils/cn';

/**
 * Deliverables Workspace:
 * High-density structured checklist table with inline editing and segmented progress.
 */
export function DeliverablesView() {
  const analysis = useScopeZeroStore((s) => s.analysis);
  const toggleDeliverable = useScopeZeroStore((s) => s.toggleDeliverable);
  const addDeliverable = useScopeZeroStore((s) => s.addDeliverable);
  const updateDeliverable = useScopeZeroStore((s) => s.updateDeliverable);
  const deleteDeliverable = useScopeZeroStore((s) => s.deleteDeliverable);
  const setSelectedRequirementId = useScopeZeroStore((s) => s.setSelectedRequirementId);
  const setRequestPanelMode = useScopeZeroStore((s) => s.setRequestPanelMode);
  const setActiveTab = useScopeZeroStore((s) => s.setActiveTab);
  const pushToast = useScopeZeroStore((s) => s.pushToast);

  const [newTitle, setNewTitle] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');

  if (!analysis) {
    return (
      <div className="h-full flex items-center justify-center p-8 text-center sz-hex-subtle">
        <div className="max-w-sm rounded-[3px] border border-border bg-surface p-6 space-y-2">
          <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-fg-subtle">
            Deliverables Workspace
          </p>
          <p className="text-[13px] text-fg-muted">
            Analyse a request to generate a checklist strictly from confirmed, non-excluded
            requirements.
          </p>
        </div>
      </div>
    );
  }

  const items = analysis.deliverables;
  const completedCount = items.filter((d) => d.completed).length;
  const completionPct = items.length === 0 ? 0 : Math.round((completedCount / items.length) * 100);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    addDeliverable(newTitle);
    setNewTitle('');
  };

  const handleCopy = async () => {
    const ok = await copyToClipboard(formatDeliverablesAsText(items));
    pushToast(
      ok
        ? { title: 'Checklist copied', variant: 'success' }
        : { title: 'Clipboard access failed', variant: 'error' }
    );
  };

  return (
    <div className="p-4 sm:p-6 space-y-4 max-w-5xl">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-fg">
            Deliverables Checklist
          </h1>
          <p className="mt-1 text-[12.5px] text-fg-muted">
            Extracted items originate strictly from confirmed, non-excluded requirements.
          </p>
        </div>

        <Button variant="secondary" size="xs" onClick={handleCopy} disabled={items.length === 0}>
          <Copy className="w-3 h-3" />
          Copy Checklist
        </Button>
      </div>

      {/* Compact Segmented Progress */}
      <div className="rounded-[3px] border border-border bg-surface p-3.5 space-y-2">
        <div className="flex items-center justify-between font-mono text-[11px]">
          <span className="uppercase tracking-[0.08em] text-fg-subtle">
            Execution Progress (Separate from Readiness {analysis.readiness.score}%)
          </span>
          <span className="text-fg font-semibold">
            {completedCount}/{items.length} · {completionPct}%
          </span>
        </div>
        <div className="flex gap-1 h-2">
          {items.length === 0 ? (
            <div className="flex-1 bg-surface-2 rounded-[1px]" />
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className={cn(
                  'flex-1 rounded-[1px] transition-colors',
                  item.completed ? 'bg-confirmed' : 'bg-surface-2'
                )}
              />
            ))
          )}
        </div>
      </div>

      {/* Inline add row */}
      <form onSubmit={handleAdd} className="flex flex-col sm:flex-row gap-2">
        <label htmlFor="sz-add-deliverable" className="sr-only">
          New deliverable title
        </label>
        <input
          id="sz-add-deliverable"
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="Add a manual deliverable item..."
          className="flex-1 h-8 rounded-[2px] border border-border bg-doc px-3 text-[12.5px] text-fg placeholder:text-fg-subtle focus:border-accent focus:outline-none"
        />
        <Button type="submit" variant="primary" size="sm" className="sz-cut-sm" disabled={!newTitle.trim()}>
          <Plus className="w-3.5 h-3.5" />
          Add Deliverable
        </Button>
      </form>

      {/* Structured checklist table */}
      <div className="rounded-[3px] border border-border bg-surface overflow-x-auto">
        {items.length === 0 ? (
          <div className="p-10 text-center text-[13px] text-fg-subtle">
            No deliverables listed yet. Add manual items above or clarify missing requirements.
          </div>
        ) : (
          <table className="w-full text-left border-collapse min-w-[540px]">
            <thead className="bg-surface-2 border-b border-border font-mono text-[10px] uppercase tracking-[0.08em] text-fg-subtle">
              <tr>
                <th className="py-2 px-3 w-[44px]">Done</th>
                <th className="py-2 px-3">Deliverable</th>
                <th className="py-2 px-3 w-[120px]">Requirement</th>
                <th className="py-2 px-3 w-[100px]">Source</th>
                <th className="py-2 px-3 text-right w-[84px]">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/75 text-[12.5px]">
              {items.map((item) => {
                const isEditing = editingId === item.id;
                return (
                  <tr key={item.id} className="hover:bg-hover/50 transition-colors">
                    <td className="py-2.5 px-3">
                      <input
                        type="checkbox"
                        checked={item.completed}
                        onChange={() => toggleDeliverable(item.id)}
                        aria-label={`Mark "${item.title}" as ${item.completed ? 'incomplete' : 'completed'}`}
                        className="h-3.5 w-3.5 accent-[#36C98F] cursor-pointer"
                      />
                    </td>
                    <td className="py-2.5 px-3">
                      {isEditing ? (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={editingTitle}
                            onChange={(e) => setEditingTitle(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                updateDeliverable(item.id, editingTitle);
                                setEditingId(null);
                              } else if (e.key === 'Escape') {
                                setEditingId(null);
                              }
                            }}
                            autoFocus
                            className="flex-1 h-7 rounded-[2px] border border-accent bg-bg px-2 text-[12.5px] text-fg focus:outline-none"
                          />
                          <Button
                            variant="primary"
                            size="xs"
                            onClick={() => {
                              updateDeliverable(item.id, editingTitle);
                              setEditingId(null);
                            }}
                            aria-label="Save deliverable name"
                          >
                            <Check className="w-3 h-3" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="xs"
                            onClick={() => setEditingId(null)}
                            aria-label="Cancel rename"
                          >
                            <X className="w-3 h-3" />
                          </Button>
                        </div>
                      ) : (
                        <div>
                          <span
                            className={cn(
                              'font-medium text-fg',
                              item.completed && 'line-through text-fg-subtle'
                            )}
                          >
                            {item.title}
                          </span>
                          <span className="ml-2 font-mono text-[10px] text-fg-subtle">
                            {CATEGORY_LABELS[item.category]}
                          </span>
                        </div>
                      )}
                    </td>
                    <td className="py-2.5 px-3">
                      {item.relatedRequirementId ? (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedRequirementId(item.relatedRequirementId!, false);
                            setRequestPanelMode('evidence');
                            setActiveTab('requirements');
                          }}
                          className="inline-flex items-center gap-1 font-mono text-[11px] text-accent-bright hover:underline cursor-pointer"
                        >
                          <Crosshair className="w-3 h-3" />
                          {item.relatedRequirementId}
                        </button>
                      ) : (
                        <span className="font-mono text-[11px] text-fg-subtle">—</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3">
                      <Badge variant={item.origin === 'extracted' ? 'confirmed' : 'accent'}>
                        {item.origin === 'extracted' ? 'Extracted' : 'Manual'}
                      </Badge>
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      {!isEditing && (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(item.id);
                              setEditingTitle(item.title);
                            }}
                            aria-label={`Edit ${item.title}`}
                            className="p-1 text-fg-subtle hover:text-fg rounded-[2px] hover:bg-hover cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteDeliverable(item.id)}
                            aria-label={`Delete ${item.title}`}
                            className="p-1 text-fg-subtle hover:text-missing rounded-[2px] hover:bg-missing-bg cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
