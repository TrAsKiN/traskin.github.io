/** GitHub-linguist palette for language dots & bars. */
export const LANG_COLORS: Record<string, string> = {
  TypeScript: '#3178c6',
  JavaScript: '#f1e05a',
  PHP: '#4f5d95',
  Lua: '#000080',
  HTML: '#e34c26',
  CSS: '#563d7c',
  SCSS: '#c6538c',
  Shell: '#89e051',
  Python: '#3572A5',
  Vue: '#41b883',
  Go: '#00ADD8',
  Dockerfile: '#384d54',
};

export function langColor(name?: string | null): string {
  return (name && LANG_COLORS[name]) || 'var(--fg-faint)';
}
