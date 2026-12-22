import { create } from 'zustand';
import { analyzeRequest } from '../engine/analyzer';
import { generateProjectBrief } from '../engine/briefGenerator';
import type {
  ClarificationQuestion,
  Deliverable,
  Obligation,
  Priority,
  ProjectAnalysis,
  RequirementCategory,
  RequirementStatus,
} from '../types/analysis';

export type WorkspaceTab =
  | 'overview'
  | 'request'
  | 'requirements'
  | 'questions'
  | 'brief'
  | 'deliverables'
  | 'readiness';

export type ThemeMode = 'light' | 'dark' | 'system';

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'info' | 'warning' | 'error';
}

export interface RequirementFilters {
  status: RequirementStatus | 'all';
  category: RequirementCategory | 'all';
  priority: Priority | 'all';
  obligation: Obligation | 'all';
  search: string;
}

const DEFAULT_FILTERS: RequirementFilters = {
  status: 'all',
  category: 'all',
  priority: 'all',
  obligation: 'all',
  search: '',
};

const THEME_STORAGE_KEY = 'scopezero-theme';

function loadStoredTheme(): ThemeMode {
  try {
    if (typeof window === 'undefined') return 'dark';
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (raw === 'light' || raw === 'dark' || raw === 'system') return raw;
  } catch {
    // Ignore storage access errors in private browsing
  }
  return 'dark';
}

function saveStoredTheme(mode: ThemeMode) {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(THEME_STORAGE_KEY, mode);
    }
  } catch {
    // Ignore
  }
}

interface ScopeZeroState {
  // Non-sensitive UI preference (persisted)
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;

  // Ephemeral in-memory workspace data (NOT persisted by default for client privacy)
  projectName: string;
  rawRequest: string;
  requestPanelMode: 'edit' | 'evidence';
  analysis: ProjectAnalysis | null;
  isAnalyzing: boolean;
  analysisError: string | null;

  // Navigation & selection
  activeTab: WorkspaceTab;
  sidebarCollapsed: boolean;
  inspectorOpen: boolean;
  selectedRequirementId: string | null;
  hoveredRequirementId: string | null;
  detailsDrawerOpen: boolean;
  requirementsViewMode: 'list' | 'grouped';
  filters: RequirementFilters;

  // Modals / overlays
  commandPaletteOpen: boolean;
  samplesModalOpen: boolean;
  settingsModalOpen: boolean;
  clientMessageModalOpen: boolean;
  resetConfirmOpen: boolean;

  // Editable brief & unsaved tracking
  hasUnsavedBriefChanges: boolean;

  // Toasts
  toasts: ToastMessage[];

  // Actions
  setProjectName: (name: string) => void;
  setRawRequest: (text: string) => void;
  setRequestPanelMode: (mode: 'edit' | 'evidence') => void;
  setActiveTab: (tab: WorkspaceTab) => void;
  toggleSidebar: () => void;
  setInspectorOpen: (open: boolean) => void;
  setSelectedRequirementId: (id: string | null, openDrawer?: boolean) => void;
  setHoveredRequirementId: (id: string | null) => void;
  setDetailsDrawerOpen: (open: boolean) => void;
  setRequirementsViewMode: (mode: 'list' | 'grouped') => void;
  setFilters: (patch: Partial<RequirementFilters>) => void;
  resetFilters: () => void;

  setCommandPaletteOpen: (open: boolean) => void;
  setSamplesModalOpen: (open: boolean) => void;
  setSettingsModalOpen: (open: boolean) => void;
  setClientMessageModalOpen: (open: boolean) => void;
  setResetConfirmOpen: (open: boolean) => void;

  runAnalysis: (overrideText?: string, overrideName?: string) => ProjectAnalysis | null;
  loadSampleAndAnalyze: (text: string, name: string) => void;
  clearRequest: () => void;
  resetWorkspace: () => void;

  // Question edits
  updateQuestionText: (id: string, text: string) => void;
  toggleQuestionSelected: (id: string) => void;
  selectAllQuestionsForMessage: (selected: boolean) => void;

  // Brief edits
  updateBriefSection: (sectionId: string, content: string) => void;
  resetBriefToGenerated: () => void;
  markBriefSaved: () => void;

  // Deliverables
  toggleDeliverable: (id: string) => void;
  addDeliverable: (title: string, category?: RequirementCategory) => void;
  updateDeliverable: (id: string, title: string) => void;
  deleteDeliverable: (id: string) => void;

  // Toasts
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
}

export const useScopeZeroStore = create<ScopeZeroState>((set, get) => ({
  theme: loadStoredTheme(),
  setTheme: (theme) => {
    saveStoredTheme(theme);
    set({ theme });
  },

  projectName: '',
  rawRequest: '',
  requestPanelMode: 'edit',
  analysis: null,
  isAnalyzing: false,
  analysisError: null,

  activeTab: 'overview',
  sidebarCollapsed: false,
  inspectorOpen: true,
  selectedRequirementId: null,
  hoveredRequirementId: null,
  detailsDrawerOpen: false,
  requirementsViewMode: 'list',
  filters: { ...DEFAULT_FILTERS },

  commandPaletteOpen: false,
  samplesModalOpen: false,
  settingsModalOpen: false,
  clientMessageModalOpen: false,
  resetConfirmOpen: false,

  hasUnsavedBriefChanges: false,
  toasts: [],

  setProjectName: (projectName) => set({ projectName }),
  setRawRequest: (rawRequest) => set({ rawRequest, analysisError: null }),
  setRequestPanelMode: (requestPanelMode) => set({ requestPanelMode }),
  setActiveTab: (activeTab) => set({ activeTab }),
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  setInspectorOpen: (inspectorOpen) => set({ inspectorOpen }),
  setSelectedRequirementId: (id, openDrawer = false) =>
    set({ selectedRequirementId: id, detailsDrawerOpen: id ? openDrawer : false, inspectorOpen: id ? true : get().inspectorOpen }),
  setHoveredRequirementId: (hoveredRequirementId) => set({ hoveredRequirementId }),
  setDetailsDrawerOpen: (detailsDrawerOpen) => set({ detailsDrawerOpen }),
  setRequirementsViewMode: (requirementsViewMode) => set({ requirementsViewMode }),
  setFilters: (patch) => set((s) => ({ filters: { ...s.filters, ...patch } })),
  resetFilters: () => set({ filters: { ...DEFAULT_FILTERS } }),

  setCommandPaletteOpen: (commandPaletteOpen) => set({ commandPaletteOpen }),
  setSamplesModalOpen: (samplesModalOpen) => set({ samplesModalOpen }),
  setSettingsModalOpen: (settingsModalOpen) => set({ settingsModalOpen }),
  setClientMessageModalOpen: (clientMessageModalOpen) => set({ clientMessageModalOpen }),
  setResetConfirmOpen: (resetConfirmOpen) => set({ resetConfirmOpen }),

  runAnalysis: (overrideText, overrideName) => {
    const text = overrideText !== undefined ? overrideText : get().rawRequest;
    const name = overrideName !== undefined ? overrideName : get().projectName;

    if (!text.trim()) {
      set({
        analysisError: 'Please paste or enter a client project request before running analysis.',
        requestPanelMode: 'edit',
      });
      return null;
    }

    set({ isAnalyzing: true, analysisError: null });
    try {
      const result = analyzeRequest(text, { projectName: name });
      set({
        rawRequest: text,
        projectName: result.request.projectName,
        analysis: result,
        isAnalyzing: false,
        requestPanelMode: 'evidence',
        activeTab: 'overview',
        selectedRequirementId: null,
        detailsDrawerOpen: false,
        hasUnsavedBriefChanges: false,
        filters: { ...DEFAULT_FILTERS },
      });
      get().pushToast({
        title: 'Analysis completed',
        description: `${result.requirements.length} requirement items evaluated in ${result.processingTimeMs} ms locally.`,
        variant: 'success',
      });
      return result;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to analyze this request. Please review your input and try again.';
      set({ isAnalyzing: false, analysisError: message });
      get().pushToast({ title: 'Analysis failed', description: message, variant: 'error' });
      return null;
    }
  },

  loadSampleAndAnalyze: (text, name) => {
    set({ samplesModalOpen: false, commandPaletteOpen: false });
    get().runAnalysis(text, name);
  },

  clearRequest: () =>
    set({
      rawRequest: '',
      analysisError: null,
      requestPanelMode: 'edit',
    }),

  resetWorkspace: () => {
    set({
      projectName: '',
      rawRequest: '',
      requestPanelMode: 'edit',
      analysis: null,
      isAnalyzing: false,
      analysisError: null,
      activeTab: 'overview',
      selectedRequirementId: null,
      hoveredRequirementId: null,
      detailsDrawerOpen: false,
      filters: { ...DEFAULT_FILTERS },
      hasUnsavedBriefChanges: false,
      resetConfirmOpen: false,
    });
    get().pushToast({
      title: 'Workspace reset',
      description: 'Cleared client request and analysis results from memory.',
      variant: 'info',
    });
  },

  updateQuestionText: (id, text) =>
    set((s) => {
      if (!s.analysis) return s;
      const questions: ClarificationQuestion[] = s.analysis.questions.map((q) =>
        q.id === id ? { ...q, text, isEdited: text !== q.originalText } : q
      );
      return { analysis: { ...s.analysis, questions } };
    }),

  toggleQuestionSelected: (id) =>
    set((s) => {
      if (!s.analysis) return s;
      const questions = s.analysis.questions.map((q) =>
        q.id === id ? { ...q, selectedForMessage: !q.selectedForMessage } : q
      );
      return { analysis: { ...s.analysis, questions } };
    }),

  selectAllQuestionsForMessage: (selected) =>
    set((s) => {
      if (!s.analysis) return s;
      const questions = s.analysis.questions.map((q) => ({ ...q, selectedForMessage: selected }));
      return { analysis: { ...s.analysis, questions } };
    }),

  updateBriefSection: (sectionId, content) =>
    set((s) => {
      if (!s.analysis) return s;
      const sections = s.analysis.brief.sections.map((sec) =>
        sec.id === sectionId
          ? { ...sec, content, isUserEdited: content !== sec.generatedContent }
          : sec
      );
      const anyEdited = sections.some((sec) => sec.isUserEdited);
      return {
        analysis: { ...s.analysis, brief: { ...s.analysis.brief, sections } },
        hasUnsavedBriefChanges: anyEdited,
      };
    }),

  resetBriefToGenerated: () => {
    const s = get();
    if (!s.analysis) return;
    const regenerated = generateProjectBrief(
      s.analysis.request,
      s.analysis.projectDetection,
      s.analysis.requirements,
      s.analysis.questions,
      s.analysis.analyzedAt
    );
    set({
      analysis: { ...s.analysis, brief: regenerated },
      hasUnsavedBriefChanges: false,
    });
    get().pushToast({
      title: 'Brief reset',
      description: 'Restored the generated brief from current analysis results.',
      variant: 'info',
    });
  },

  markBriefSaved: () => set({ hasUnsavedBriefChanges: false }),

  toggleDeliverable: (id) =>
    set((s) => {
      if (!s.analysis) return s;
      const deliverables = s.analysis.deliverables.map((d) =>
        d.id === id ? { ...d, completed: !d.completed } : d
      );
      return { analysis: { ...s.analysis, deliverables } };
    }),

  addDeliverable: (title, category = 'deliverables') => {
    const clean = title.trim();
    if (!clean) return;
    set((s) => {
      if (!s.analysis) return s;
      const nextNum = s.analysis.deliverables.length + 1;
      const newItem: Deliverable = {
        id: `DEL-M${Date.now().toString(36).slice(-4).toUpperCase()}-${nextNum}`,
        title: clean,
        completed: false,
        origin: 'manual',
        category,
      };
      return {
        analysis: {
          ...s.analysis,
          deliverables: [...s.analysis.deliverables, newItem],
        },
      };
    });
    get().pushToast({ title: 'Checklist updated', description: `Added "${clean}".`, variant: 'success' });
  },

  updateDeliverable: (id, title) => {
    const clean = title.trim();
    if (!clean) return;
    set((s) => {
      if (!s.analysis) return s;
      const deliverables = s.analysis.deliverables.map((d) =>
        d.id === id ? { ...d, title: clean } : d
      );
      return { analysis: { ...s.analysis, deliverables } };
    });
    get().pushToast({ title: 'Checklist updated', description: 'Deliverable renamed.', variant: 'info' });
  },

  deleteDeliverable: (id) => {
    set((s) => {
      if (!s.analysis) return s;
      const deliverables = s.analysis.deliverables.filter((d) => d.id !== id);
      return { analysis: { ...s.analysis, deliverables } };
    });
    get().pushToast({ title: 'Checklist updated', description: 'Deliverable removed.', variant: 'info' });
  },

  pushToast: (toast) => {
    const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    set((s) => ({ toasts: [...s.toasts.slice(-3), { ...toast, id }] }));
    if (typeof window !== 'undefined') {
      window.setTimeout(() => {
        get().dismissToast(id);
      }, 3600);
    }
  },

  dismissToast: (id) =>
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));
