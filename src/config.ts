/** Defaults also used by clients while a profile has no saved overrides. */
export const defaults = {
  shortcuts: {
    sessionSwitch: true,
    adjacentSessionSwitch: true,
    conversationFind: true,
    conversationExport: true,
  },
  inputBehavior: {
    typeToFocus: false,
  },
}

export type Preferences = typeof defaults
