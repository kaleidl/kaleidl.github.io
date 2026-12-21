/**
 * "Use this profile": turn the playground's current profile pane into a
 * starter program for each of the four runtimes. The snippet embeds the
 * profile text verbatim in the loader call for the active realization
 * and shows the Engine call that reads value and reference.
 */

export interface ProfileRecipe {
  id: 'ruby' | 'python' | 'rust' | 'ts'
  label: string
  code: string
  note: string
}

type Format = 'yaml' | 'lml'

function rubyHeredoc(text: string): string {
  let delimiter = 'KALEIDL_PROFILE'
  const lines = new Set(text.split('\n'))
  while (lines.has(delimiter)) delimiter += '_'
  const body = text
    .split('\n')
    .map((line) => (line.length ? `  ${line}` : ''))
    .join('\n')
  return `PROFILE = <<~'${delimiter}'\n${body}\n${delimiter}`
}

function pythonLiteral(text: string): string {
  if (!text.includes('"""') && !text.endsWith('"') && !text.endsWith('\\')) {
    return `r"""${text}"""`
  }
  return JSON.stringify(text)
}

function rustRawString(text: string): string {
  let hashes = '#'
  while (text.includes(`"${hashes}`)) hashes += '#'
  return `r${hashes}"${text}"${hashes}`
}

function tsTemplateLiteral(text: string): string {
  const escaped = text
    .replace(/\\/g, '\\\\')
    .replace(/`/g, '\\`')
    .replace(/\$\{/g, '\\${')
  return `\`${escaped}\``
}

const LOADERS: Record<Format, Record<ProfileRecipe['id'], string>> = {
  yaml: {
    ruby: 'Kaleidl.load_yaml',
    python: 'ProfileLoader.load_yaml',
    rust: 'load_yaml',
    ts: 'loadProfile',
  },
  lml: {
    ruby: 'Kaleidl.load_lml',
    python: 'ProfileLoader.load_lml',
    rust: 'load_lml',
    ts: 'loadLml',
  },
}

export function profileRecipes(profileText: string, format: Format): ProfileRecipe[] {
  const rubyLoader = LOADERS[format].ruby
  const pythonLoader = LOADERS[format].python
  const rustLoader = LOADERS[format].rust
  const tsLoader = LOADERS[format].ts

  const ruby = `require "kaleidl"

${rubyHeredoc(profileText)}

profile = ${rubyLoader}(PROFILE)

# Build the content tree — the playground's Document tree pane is JSON:
tree = Kaleidl::ContentElement.new(id: "doc", type: "document", context: "DocumentContext")
labels = Kaleidl::Engine.new(profile).label(tree).labels_by_element_id
labels.each { |id, label| puts "${'#{id}'}: ${'#{label.value}'} | ${'#{label.reference}'}" }`

  const python = `from kaleidl import Element, Engine, ProfileLoader

PROFILE = ${pythonLiteral(profileText)}

profile = ${pythonLoader}(PROFILE)

# Build the content tree — the playground's Document tree pane is JSON:
tree = Element(type="document", id="doc", context="DocumentContext")
labels = Engine(profile).label(tree).result.labels_by_element_id()
for element_id, label in labels.items():
    print(element_id, "|", label.value, "|", label.reference)`

  const rust = `use std::collections::HashMap;

use kaleidl::{${rustLoader}, Element, Engine};

const PROFILE: &str = ${rustRawString(profileText)};

fn main() {
    let profile = ${rustLoader}(PROFILE).unwrap();

    // Build the content tree — the playground's Document tree pane is JSON:
    let tree = Element {
        etype: "document".into(),
        id: "doc".into(),
        context: Some("DocumentContext".into()),
        definition: None,
        number: None,
        children: Vec::new(),
    };
    let mut engine = Engine::new(profile, HashMap::new()).unwrap();
    engine.label(&tree).unwrap();
    let labels = engine.result().labels_by_element_id();
    for (id, label) in labels {
        println!("{}: {} | {}", id, label.value, label.reference);
    }
}`

  const tsImport =
    format === 'lml'
      ? `import { Engine, Element } from "kaleidl";
import { loadLml } from "kaleidl/node";`
      : `import { Engine, Element, loadProfile } from "kaleidl";`
  const tsCall = format === 'lml' ? 'await loadLml(PROFILE)' : 'loadProfile(PROFILE)'
  const ts = `${tsImport}

const PROFILE = ${tsTemplateLiteral(profileText)};

const profile = ${tsCall};

// Build the content tree — the playground's Document tree pane is JSON:
const tree = new Element({ type: "document", id: "doc", context: "DocumentContext" });
const labels = new Engine(profile).label(tree).result.labelsByElementId();
for (const [id, label] of Object.entries(labels)) {
  console.log(id, "|", label.value, "|", label.reference);
}`

  return [
    {
      id: 'ruby',
      label: 'Ruby',
      code: ruby,
      note: 'The Ruby native runtime. The profile text is embedded as a heredoc and loaded with the matching loader.',
    },
    {
      id: 'python',
      label: 'Python',
      code: python,
      note: 'The Python runtime (native wheel or pure-Python fallback). ProfileLoader.load_yaml reads YAML text; load_lml reads LML.',
    },
    {
      id: 'rust',
      label: 'Rust',
      code: rust,
      note: 'The core crate. The profile is embedded as a raw string; replace the document tree with your own.',
    },
    {
      id: 'ts',
      label: 'TypeScript',
      code: ts,
      note:
        format === 'lml'
          ? 'Node entry point: loadLml is async and needs the wasm parser; in the browser use profileFromLmlTree with the sealed artifact.'
          : 'The browser-pure core: loadProfile parses YAML text; Engine and Element are the same classes the playground runs.',
    },
  ]
}
