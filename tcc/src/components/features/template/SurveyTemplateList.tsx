'use client';

import { useState, useEffect, useMemo } from 'react';
import type { SurveyTemplateRow } from '@/src/lib/api/types';
import { getAllTemplates, deleteTemplate } from '@/src/lib/api/templates';
import { formatDate } from '@/src/lib/utils/time';

import { Tooltip, IconButton } from '@mui/material';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { StyledDialog } from '@/src/components/ui/StyledDialog';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import { Menu, MenuItem, ListItemIcon, ListItemText, Divider as MuiDivider } from '@mui/material';

import { BRAND } from '@/src/styles/brand';

export interface SurveyTemplate {
  id: string;
  name: string;
  description: string;
  categories: string[];
  questionCount: number;
  estimatedTime: string;

  ownerId: number | null;
  createdAt: string;

  // keep the original row so selecting a template can load schema_json later
  raw: SurveyTemplateRow;
}

interface TemplateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTemplate: (template: SurveyTemplate) => void;
}

function estimateTimeFromQuestionCount(n: number) {
  // simple heuristic: ~20–30 sec per question
  const min = Math.max(1, Math.round((n * 20) / 60));
  const max = Math.max(min + 1, Math.round((n * 30) / 60));
  return `${min}-${max} min`;
}

function mapRowToUiTemplate(row: SurveyTemplateRow): SurveyTemplate {
  const tagsRaw = row.metadata?.tags;

  const categories = Array.isArray(tagsRaw)
    ? tagsRaw.filter((t): t is string => typeof t === 'string')
    : [];

  const qCount = Array.isArray(row.schema_json?.pages)
    ? row.schema_json.pages.reduce((sum, p) => sum + (p.elements?.length ?? 0), 0)
    : 0;

  return {
    id: String(row.template_id),
    name: row.title,
    description: row.description ?? '',
    categories: categories.length ? categories : ['General'],
    questionCount: qCount,
    estimatedTime: estimateTimeFromQuestionCount(qCount),
    ownerId: row.owner_id,
    createdAt: row.created_at,
    raw: row,
  };
}

export function SurveyTemplateList({ isOpen, onClose, onSelectTemplate }: TemplateModalProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const [templates, setTemplates] = useState<SurveyTemplate[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [templateToDelete, setTemplateToDelete] = useState<SurveyTemplate | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteErr, setDeleteErr] = useState<string | null>(null);

  const [menuAnchorEl, setMenuAnchorEl] = useState<null | HTMLElement>(null);
  const [menuTemplate, setMenuTemplate] = useState<SurveyTemplate | null>(null);

  const menuOpen = Boolean(menuAnchorEl);

  const openMenu = (e: React.MouseEvent<HTMLElement>, t: SurveyTemplate) => {
    e.stopPropagation();
    setMenuAnchorEl(e.currentTarget);
    setMenuTemplate(t);
  };

  const closeMenu = () => {
    setMenuAnchorEl(null);
    setMenuTemplate(null);
  };

  const confirmDelete = async () => {
    if (!templateToDelete) return;

    try {
      setDeleting(true);
      setDeleteErr(null);

      await deleteTemplate(Number(templateToDelete.id));

      // remove from UI immediately
      setTemplates((prev) => prev.filter((t) => t.id !== templateToDelete.id));

      // close dialog
      setDeleteDialogOpen(false);
      setTemplateToDelete(null);
    } catch (e) {
      setDeleteErr(e instanceof Error ? e.message : 'Failed to delete template');
    } finally {
      setDeleting(false);
    }
  };

  const openDeleteDialog = (t: SurveyTemplate) => {
    setTemplateToDelete(t);
    setDeleteErr(null);
    setDeleteDialogOpen(true);
  };

  const closeDeleteDialog = () => {
    if (deleting) return; // optional: prevent closing while request in-flight
    setDeleteDialogOpen(false);
    setTemplateToDelete(null);
    setDeleteErr(null);
  };

  // Close on Escape key (keep your existing logic)
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  // ✅ Fetch templates when modal opens
  useEffect(() => {
    if (!isOpen) return;

    let cancelled = false;

    (async () => {
      try {
        setLoading(true);
        setError(null);
        const rows = await getAllTemplates();
        console.log('templates', rows);
        if (cancelled) return;
        setTemplates(rows.map(mapRowToUiTemplate));
      } catch (e) {
        if (cancelled) return;
        setError(e instanceof Error ? e.message : 'Failed to load templates');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  const categories = useMemo(() => {
    const all = templates.flatMap((t) => t.categories);
    return ['all', ...Array.from(new Set(all))];
  }, [templates]);

  const filteredTemplates = useMemo(() => {
    return templates.filter((template) => {
      const matchesSearch =
        template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        template.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory =
        selectedCategory === 'all' || template.categories.includes(selectedCategory);
      return matchesSearch && matchesCategory;
    });
  }, [templates, searchQuery, selectedCategory]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-gray-900/50" onClick={onClose} />

      <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[85vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#DAE0DB]">
          <div>
            <h2 className="text-xl font-semibold text-[#111827]">Choose a Template</h2>
            <p className="text-sm text-[#6C8270] mt-0.5">
              Select a pre-built survey template to get started quickly
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-[#6C8270] hover:text-[#111827] hover:bg-[#F8FCF9] rounded-lg transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Search and Filter */}
        <div className="px-6 py-4 border-b border-[#DAE0DB] space-y-3">
          <div className="relative">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6C8270]"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <input
              type="text"
              placeholder="Search templates..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-[#DAE0DB] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#50ab72] focus:border-transparent"
            />
          </div>

          <div className="flex gap-2 flex-wrap">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                  selectedCategory === category
                    ? 'bg-[#50ab72] text-white'
                    : 'bg-[#F8FCF9] text-[#6C8270] hover:bg-[rgba(11,187,7,0.1)]'
                }`}
              >
                {category === 'all' ? 'All Categories' : category}
              </button>
            ))}
          </div>
        </div>

        {/* Templates Grid */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {loading ? (
            <div className="py-16 text-center text-[#6C8270]">Loading templates...</div>
          ) : error ? (
            <div className="py-16 text-center">
              <p className="text-[#6C8270] font-medium">{error}</p>
              <p className="text-sm text-[#6C8270]/70 mt-1">Try reopening the modal.</p>
            </div>
          ) : filteredTemplates.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <svg
                className="w-16 h-16 text-[#DAE0DB] mb-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              <p className="text-[#6C8270] font-medium">No templates found</p>
              <p className="text-sm text-[#6C8270]/70 mt-1">Try adjusting your search or filters</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredTemplates.map((template) => {
                const shown = template.categories.slice(0, 3);
                const extra = template.categories.length - shown.length;

                return (
                  <div
                    key={template.id}
                    className="text-left p-4 border border-[#DAE0DB] rounded-lg transition-all group flex flex-col h-full"
                  >
                    <div className="space-y-2">
                      {/* categories */}
                      <div className="flex flex-wrap gap-2 mb-2">
                        {shown.map((c) => (
                          <span
                            key={c}
                            className="text-xs inline-flex items-center gap-1.5 px-2 py-1 rounded border "
                            style={{ backgroundColor: BRAND.greenHover, color: BRAND.green }}
                          >
                            {c}
                          </span>
                        ))}
                        {extra > 0 && <span className="text-xs text-[#6C8270]">+{extra} more</span>}
                      </div>

                      {/* title */}
                      <Tooltip
                        title={template.name}
                        arrow
                        placement="top"
                        componentsProps={{
                          tooltip: {
                            sx: {
                              bgcolor: 'white',
                              border: 1,
                              color: BRAND.green,
                              fontSize: 12,
                              borderRadius: 2,
                              px: 1.25,
                              py: 0.75,
                              maxWidth: 360,
                            },
                          },
                          arrow: {
                            sx: {
                              color: BRAND.green,
                            },
                          },
                        }}
                      >
                        <h3 className="font-bold text-[#111827] transition-colors truncate">
                          {template.name}
                        </h3>
                      </Tooltip>

                      {/* description */}
                      <p className="text-sm text-[#6C8270] mb-3 line-clamp-2">
                        {template.description}
                      </p>
                      <p className="text-xs text-[#6C8270]">
                        Created by {template.ownerId} at {formatDate(template.createdAt)}
                      </p>
                    </div>

                    {/* BOTTOM ACTIONS (always pinned) */}
                    <div className="mt-auto pt-4 flex items-end justify-between gap-3">
                      {/* chips */}
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#6C8270]">
                        <span className="inline-flex items-center gap-1.5 py-1 text-[#6C8270]">
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                          </svg>
                          {template.questionCount} questions
                        </span>

                        <span className="inline-flex items-center gap-1.5 py-1 text-[#6C8270]">
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                          </svg>
                          {template.estimatedTime}
                        </span>
                      </div>

                      {/* action */}
                      <div className="flex justify-end space-x-2">
                        <button
                          onClick={() => {
                            onSelectTemplate(template);
                            onClose();
                          }}
                          className="p-2 border rounded-lg text-sm hover:shadow-md transition-all"
                          style={{ backgroundColor: BRAND.greenSoft, color: BRAND.green }}
                        >
                          Use Template
                        </button>
                        <IconButton
                          aria-label="Template actions"
                          onClick={(e) => openMenu(e, template)}
                          sx={{
                            borderRadius: 2.5,
                            border: `1px solid ${BRAND.border}`,
                            color: BRAND.muted,
                            '&:hover': { bgcolor: BRAND.greenHover, color: BRAND.green },
                          }}
                        >
                          <MoreVertIcon fontSize="small" />
                        </IconButton>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#DAE0DB] bg-[#F8FCF9] rounded-b-xl">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#6C8270]">
              {filteredTemplates.length} {filteredTemplates.length === 1 ? 'template' : 'templates'}{' '}
              available
            </p>
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm text-[#6C8270] hover:bg-white rounded-lg transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
      <Menu
        anchorEl={menuAnchorEl}
        open={menuOpen}
        onClose={closeMenu}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        PaperProps={{
          sx: {
            borderRadius: 2,
            border: `1px solid ${BRAND.border}`,
            boxShadow: '0 18px 60px rgba(0,0,0,0.12)',
            minWidth: 220,
          },
        }}
      >
        <MenuItem
          onClick={() => {
            if (!menuTemplate) return;
            // TODO: replace with your edit flow:
            // onEditTemplate?.(menuTemplate) or navigate to edit page
            closeMenu();
            console.log('Edit template', menuTemplate.id);
          }}
        >
          <ListItemIcon>
            <EditOutlinedIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText primary="Edit template (Coming soon!)" />
        </MenuItem>

        <MuiDivider />

        <MenuItem
          onClick={() => {
            if (!menuTemplate) return;
            closeMenu();
            openDeleteDialog(menuTemplate);
          }}
          sx={{
            color: 'error.main',
            '& .MuiListItemIcon-root': { color: 'error.main' },
          }}
        >
          <ListItemIcon>
            <DeleteOutlineIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText primary="Delete template" />
        </MenuItem>
      </Menu>
      <StyledDialog
        open={deleteDialogOpen}
        onClose={closeDeleteDialog}
        title="Delete template?"
        showCloseIcon
        actions={
          <>
            <button
              onClick={closeDeleteDialog}
              disabled={deleting}
              className="px-4 py-2 text-sm rounded-lg border border-[#DAE0DB] text-[#6C8270] hover:bg-white disabled:opacity-60"
            >
              Cancel
            </button>

            <button
              onClick={() => void confirmDelete()}
              disabled={deleting}
              className="px-4 py-2 text-sm rounded-lg text-white disabled:opacity-60"
              style={{ backgroundColor: '#DC2626' }} // red
            >
              {deleting ? 'Deleting...' : 'Delete'}
            </button>
          </>
        }
      >
        <div className="space-y-2">
          <p className="text-sm text-[#6C8270] py-6">
            {templateToDelete ? (
              <>
                You are about to delete the template <b>&quot;{templateToDelete.name}&quot;</b>.
                This action cant be undone.
              </>
            ) : null}
          </p>

          {deleteErr ? (
            <p className="text-sm" style={{ color: '#DC2626' }}>
              {deleteErr}
            </p>
          ) : null}
        </div>
      </StyledDialog>
    </div>
  );
}
