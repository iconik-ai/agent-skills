// Kind dispatcher, reading order, splitting, source links.
import { layoutGraph } from './graph.mjs';
import { layoutSequence } from './sequence.mjs';
import { layoutData, shouldSplit, dataParts } from './datamodel.mjs';
import { layoutTree } from './tree.mjs';
import { layoutTimeline } from './timeline.mjs';

export function layout(spec, opts = {}) {
  let geo;
  switch (spec.kind) {
    case 'sequence': geo = layoutSequence(spec, opts); break;
    case 'data': geo = layoutData(spec, opts); break;
    case 'hierarchy': geo = layoutTree(spec, opts); break;
    case 'timeline': geo = layoutTimeline(spec, opts); break;
    default: geo = layoutGraph(opts.narrow && !spec.direction ? { ...spec, direction: 'TB' } : spec, opts);
  }
  if (['system', 'process', 'states'].includes(spec.kind)) {
    const mainIdx = new Map((geo.main || []).map((id, i) => [id, i]));
    geo.nodes.sort((a, b) => (mainIdx.has(a.id) ? 0 : 1) - (mainIdx.has(b.id) ? 0 : 1) ||
      (mainIdx.get(a.id) ?? 0) - (mainIdx.get(b.id) ?? 0) || a.col - b.col || a.row - b.row);
  }
  return geo;
}

// The figures one spec becomes: itself, or for a big grouped data model a map
// of the areas followed by one diagram per area.
export function pieces(spec, id = 'fig1') {
  if (!shouldSplit(spec)) return [{ spec, id }];
  const { map, parts } = dataParts(spec, g => `${id}-${g}`);
  return [{ spec: { ...map, _map: true }, id, caption: 'Map of the areas' },
    ...parts.map(p => ({ spec: p, id: `${id}-${p.group}`, caption: `${p.title} (${p.entities.filter(t => !t.ghost).length} tables)` }))];
}

// Remote URL with any user name, password or token removed, and no query string.
export function cleanRemote(url) {
  if (!url) return '';
  return String(url).trim().replace(/^([a-z][\w+.-]*:\/\/)[^@/]+@/i, '$1').replace(/[?#].*$/, '');
}

// Link to a file at a commit on a known public forge; null otherwise.
export function sourceUrl(repo, src) {
  if (!repo?.remote || !repo?.commit || !src?.path) return null;
  let r = cleanRemote(repo.remote).replace(/\.git$/, '');
  const ssh = r.match(/^(?:ssh:\/\/)?git@([^:/]+)[:/](.+)$/);
  if (ssh) r = `https://${ssh[1]}/${ssh[2]}`;
  const m = r.match(/^https:\/\/(github\.com|gitlab\.com|codeberg\.org)\/(.+)$/);
  if (!m) return null;
  const [a, b] = String(src.lines || '').split('-').map(Number);
  const p = src.path.split('/').map(encodeURIComponent).join('/');
  // rendered Markdown ignores line anchors unless the forge is asked for the plain source
  const md = /\.(md|markdown)$/i.test(src.path);
  if (m[1] === 'github.com') return `${r}/blob/${repo.commit}/${p}${md ? '?plain=1' : ''}${a ? `#L${a}${b ? `-L${b}` : ''}` : ''}`;
  if (m[1] === 'gitlab.com') return `${r}/-/blob/${repo.commit}/${p}${md ? '?plain=1' : ''}${a ? `#L${a}${b ? `-${b}` : ''}` : ''}`;
  return `${r}/src/commit/${repo.commit}/${p}${md ? '?display=source' : ''}${a ? `#L${a}${b ? `-L${b}` : ''}` : ''}`;
}
