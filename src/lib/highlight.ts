/**
 * Syntax-highlighting helpers shared by the site pages: each returns an
 * HTML string (escaped, wrapped in the tok-* spans the palette styles).
 */

export const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export const yamlPane = (src: string) =>
  src
    .split('\n')
    .map((line) => {
      const t = line.trim()
      if (t.startsWith('#')) return `<span class="tok-g">${esc(line)}</span>`
      let out = esc(line)
      out = out.replace(/("[^"]*")/g, '<span class="tok-a">$1</span>')
      out = out.replace(/(\{ref: [A-Za-z0-9_]+\})/g, '<span class="tok-a">$1</span>')
      out = out.replace(
        /^(\s*- )?([A-Za-z_][A-Za-z0-9_]*)(:)(\s|$)/,
        (_m, dash, key, colon, tail) =>
          `${dash ?? ''}<span class="tok-c">${key}</span>${colon}${tail}`,
      )
      return out
    })
    .join('\n')

export const jsonPane = (src: string) =>
  src
    .split('\n')
    .map((line) => {
      const t = line.trim()
      if (t.startsWith('//')) return `<span class="tok-g">${esc(line)}</span>`
      let out = esc(line)
      out = out.replace(/("(?:type|context)": )("[^"]*")/g, (_m, k, v) =>
        `<span class="tok-c">${k}</span><span class="tok-a">${v}</span>`,
      )
      return out
    })
    .join('\n')

export const lmlPane = (src: string) =>
  src
    .split('\n')
    .map((line) => {
      const t = line.trim()
      if (t.startsWith('//')) return `<span class="tok-g">${esc(line)}</span>`
      let out = esc(line)
      out = out.replace(
        /^(\s*)instance\s+([A-Za-z0-9_]+)\s+&lt;\s+([A-Za-z0-9_]+)\s*\{$/,
        (_m, indent, name, type) =>
          `${indent}instance <span class="tok-c">${name}</span> &lt; <span class="tok-a">${type}</span> {`,
      )
      out = out.replace(
        /^(\s*)instance\s+"([^"]+)"\s*\{\s*isa\s+([A-Za-z0-9_]+);?\s*$/,
        (_m, indent, name, type) =>
          `${indent}instance "<span class="tok-c">${name}</span>" { isa <span class="tok-a">${type}</span>;`,
      )
      out = out.replace(
        /^(\s*)instance\s+([A-Za-z0-9_]+)\s*\{\s*isa\s+([A-Za-z0-9_]+);?\s*$/,
        (_m, indent, name, type) =>
          `${indent}instance <span class="tok-c">${name}</span> { isa <span class="tok-a">${type}</span>;`,
      )
      out = out.replace(
        /^(\s*)([A-Za-z][A-Za-z0-9_]*)\s+"([A-Za-z0-9_]+)"\s*\{$/,
        (_m, indent, type, name) =>
          `${indent}<span class="tok-a">${type}</span> "<span class="tok-c">${name}</span>" {`,
      )
      out = out.replace(/^(\s*)([A-Za-z_][A-Za-z0-9_]*)(\s*=\s*)"([^"]*)"$/, (_m, indent, key, eq, value) =>
        `${indent}<span class="tok-c">${key}</span>${eq}<span class="tok-a">"${value}"</span>`,
      )
      out = out.replace(
        /^(\s*)([A-Za-z_][A-Za-z0-9_]*)(\s*=\s*)([A-Za-z0-9_]+)$/,
        (_m, indent, key, eq, value) =>
          `${indent}<span class="tok-c">${key}</span>${eq}<span class="tok-a">${value}</span>`,
      )
      out = out.replace(/ref:\(([A-Za-z0-9_]+)\)/g, 'ref:(<span class="tok-a">$1</span>)')
      return out
    })
    .join('\n')

const codeLines = (src: string, comment: string) =>
  src
    .split('\n')
    .map((line) => {
      if (line.trim().startsWith(comment)) return `<span class="tok-g">${esc(line)}</span>`
      let out = esc(line)
      out = out.replace(/("(?:\\.|[^"\\])*")/g, '<span class="tok-a">$1</span>')
      if (comment === '#') {
        out = out.replace(/('(?:\\.|[^'\\])*')/g, '<span class="tok-a">$1</span>')
      }
      const idx = out.indexOf(comment === '#' ? ' #' : ' //')
      if (idx > 0 && !out.slice(idx).includes('<span')) {
        out = `${out.slice(0, idx)}<span class="tok-g">${out.slice(idx)}</span>`
      }
      return out
    })
    .join('\n')

export const rubyPane = (src: string) => codeLines(src, '#')
export const pythonPane = (src: string) => codeLines(src, '#')
export const rustPane = (src: string) => codeLines(src, '//')
export const tsPane = (src: string) => codeLines(src, '//')
export const txtPane = (src: string) => esc(src)
