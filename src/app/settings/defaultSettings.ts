import { DEFAULT_REASONING_VALUE } from '../../core/providers/reasoning';
import type { ClaudianSettings, ProviderConfigMap } from '../../core/types/settings';

/**
 * Application defaults. Provider-owned defaults are assembled by the composition
 * root and injected, so app settings never import concrete providers.
 */
export function createDefaultClaudianSettings(providerConfigs: ProviderConfigMap): ClaudianSettings {
  return structuredClone({ ...DEFAULT_CLAUDIAN_SETTINGS, providerConfigs });
}

/** Provider-neutral defaults; `providerConfigs` stays empty until providers inject theirs. */
export const DEFAULT_CLAUDIAN_SETTINGS: ClaudianSettings = {
  userName: '',

  permissionMode: 'auto',

  model: 'haiku',
  effortLevel: DEFAULT_REASONING_VALUE,
  serviceTier: 'default',
  enableAutoTitleGeneration: true,
  titleGenerationLocale: '',
  titleGenerationModel: '',
  showTabTitlesByDefault: true,
  chatFontScale: 100,

  excludedTags: [],
  mediaFolder: '',
  systemPrompt: '',
  inlineEditPresets: [
    'Fix grammar | Fix grammar, spelling and punctuation. Keep the meaning, tone and Markdown formatting.',
    'Make concise | Make this more concise without losing information. Keep the Markdown formatting.',
    'Polish | Improve clarity and flow so it reads naturally. Keep the meaning and Markdown formatting.',
    'Translate to English | Translate this into natural English. Keep the Markdown formatting.',
  ].join('\n'),

  sharedEnvironmentVariables: '',
  envSnippets: [],

  keyboardNavigation: {
    scrollUpKey: 'w',
    scrollDownKey: 's',
    focusInputKey: 'i',
  },
  requireCommandOrControlEnterToSend: false,

  locale: 'en',

  providerConfigs: {},

  settingsProvider: 'claude',
  lastSelectedChatModel: null,
  inlineEditModel: null,
  savedProviderModel: {},
  savedProviderEffort: {},
  savedProviderServiceTier: {},
  savedProviderPermissionMode: {},

  enableAutoScroll: true,
  deferMathRenderingDuringStreaming: true,
  pluginRenderedFenceLanguages: [],
  expandFileEditsByDefault: false,
  chatViewPlacement: 'right-sidebar',
  enableZenMode: true,
  zenModePosition: null,
  enableDualPane: true,
  dualPaneSide: 'right',
  restoreTabsOnStartup: true,
  skillsSynced: false,
  sessionManagerOrganization: 'list',
  sessionManagerSort: 'last-updated',
  sessionAutoArchiveAfter: 'off',
  pinnedLinkedContentPaths: [],

  hiddenCommands: [],
};
