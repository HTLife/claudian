import type { Command, Component, Editor, EventRef, MarkdownFileInfo, Menu, MenuItem } from 'obsidian';
import { MarkdownView, Notice } from 'obsidian';

import { buildCursorContext } from '@/core/prompt/editorContext';
import type { FeatureHost } from '@/features/FeatureHost';
import type { InlineEditSessionOwner } from '@/features/inline-edit/InlineEditSessionOwner';
import { type InlineEditContext, InlineEditModal } from '@/features/inline-edit/ui/InlineEditModal';
import { t } from '@/i18n/i18n';

export interface InlineEditCommandDeps {
  readonly host: FeatureHost;
  /** Owns the lifetime of rendered previews. */
  readonly component: Component;
  readonly sessions: InlineEditSessionOwner;
}

function buildInlineEditContext(editor: Editor): InlineEditContext {
  const selectedText = editor.getSelection();
  if (selectedText.trim()) {
    return { mode: 'selection', selectedText };
  }

  const cursor = editor.getCursor();
  const cursorContext = buildCursorContext(
    (line) => editor.getLine(line),
    editor.lineCount(),
    cursor.line,
    cursor.ch,
  );
  return { mode: 'cursor', cursorContext };
}

/** Opens Inline Edit on the active Markdown editor; a preset instruction submits at once. */
async function runInlineEdit(
  deps: InlineEditCommandDeps,
  editor: Editor,
  ctx: MarkdownView | MarkdownFileInfo,
  presetInstruction?: string,
): Promise<void> {
  const { host } = deps;
  const view = ctx instanceof MarkdownView
    ? ctx
    : host.app.workspace.getActiveViewOfType(MarkdownView);
  if (!view) {
    new Notice(t('inlineEdit.viewUnavailable'));
    return;
  }

  const baseContext = buildInlineEditContext(editor);
  const editContext: InlineEditContext = baseContext.mode === 'selection' && presetInstruction
    ? { ...baseContext, presetInstruction }
    : baseContext;
  const modal = new InlineEditModal(
    host.app,
    host,
    deps.component,
    editor,
    view,
    editContext,
    view.file?.path || 'unknown',
    deps.sessions,
  );
  const result = await modal.openAndWait();

  if (result.decision === 'accept' && result.editedText !== undefined) {
    new Notice(editContext.mode === 'cursor' ? t('inlineEdit.inserted') : t('inlineEdit.applied'));
  }
}

/** Edits the selection, or inserts at the cursor, of the active Markdown editor. */
export function createInlineEditCommand(deps: InlineEditCommandDeps): Command {
  return {
    id: 'inline-edit',
    name: t('inlineEdit.commandName'),
    editorCallback: (editor: Editor, ctx: MarkdownView | MarkdownFileInfo) => runInlineEdit(deps, editor, ctx),
  };
}

export interface InlineEditPreset {
  readonly label: string;
  readonly instruction: string;
}

/** Parses `Label | instruction` lines; blank lines and lines without both parts are skipped. */
export function parseInlineEditPresets(text: string): InlineEditPreset[] {
  const presets: InlineEditPreset[] = [];
  for (const line of text.split('\n')) {
    const separator = line.indexOf('|');
    if (separator < 0) continue;
    const label = line.slice(0, separator).trim();
    const instruction = line.slice(separator + 1).trim();
    if (label && instruction) presets.push({ label, instruction });
  }
  return presets;
}

/** Adds a "Claudian" submenu of preset instructions to the editor context menu for selected text. */
export function registerInlineEditPresetMenu(
  deps: InlineEditCommandDeps,
  registerEvent: (eventRef: EventRef) => void,
): void {
  registerEvent(deps.host.app.workspace.on('editor-menu', (menu, editor, info) => {
    if (!editor.getSelection().trim()) return;
    const presets = parseInlineEditPresets(deps.host.settings.inlineEditPresets ?? '');
    if (presets.length === 0) return;
    menu.addItem((item) => {
      item.setTitle(t('inlineEdit.presetsMenu')).setIcon('bot').setSection('selection');
      const submenu = (item as MenuItem & { setSubmenu(): Menu }).setSubmenu();
      for (const preset of presets) {
        submenu.addItem((presetItem) => {
          presetItem.setTitle(preset.label).onClick(() => {
            void runInlineEdit(deps, editor, info, preset.instruction);
          });
        });
      }
    });
  }));
}
