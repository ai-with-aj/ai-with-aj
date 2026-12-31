/** App icons in `public/tools`, keyed by a lowercase prefix of the tool name. */
const TOOL_ICONS: [prefix: string, src: string][] = [
  ["higgsfield", "/tools/higgsfield.png"],
  ["chatgpt", "/tools/chatgpt.png"],
  ["seedance", "/tools/seedance.png"],
  ["happywan", "/tools/happywan.svg"],
  ["muse", "/tools/muse.svg"],
  ["claude", "/tools/claude.svg"],
  ["elevenlabs", "/tools/elevenlabs.svg"],
  ["kahoot", "/tools/kahoot.svg"],
];

/** Ignores case and spaces, so "Eleven Labs" matches too. Unknown tools have no icon. */
export function toolIcon(name: string): string | undefined {
  const key = name.toLowerCase().replace(/\s+/g, "");
  return TOOL_ICONS.find(([prefix]) => key.startsWith(prefix))?.[1];
}
