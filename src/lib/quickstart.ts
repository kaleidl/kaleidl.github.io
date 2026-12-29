/**
 * The same three-step recipe — install, load a profile, label a tree —
 * in the four runtimes. Each snippet matches the runnable quickstart in
 * its repository (examples/quickstart.*) and prints the same two lines.
 */

export interface QuickstartLang {
  id: 'ruby' | 'python' | 'rust' | 'ts'
  label: string
  install: string
  registry: { label: string; href: string }
  repo: { label: string; href: string }
  code: string
  output: string
  note: string
}

export const PROFILE_URL =
  'https://github.com/kaleidl/kaleidl-testsuite/blob/v0.1.10/vectors/profiles/iso_iec_label_style.yaml'

export const QUICKSTART: QuickstartLang[] = [
  {
    id: 'ruby',
    label: 'Ruby',
    install: 'gem install kaleidl',
    registry: { label: 'RubyGems', href: 'https://rubygems.org/gems/kaleidl' },
    repo: { label: 'kaleidl-ruby', href: 'https://github.com/kaleidl/kaleidl-ruby' },
    note: 'The loaders return a typed Kaleidl::Profile — profile.instances are Kaleidl::Instance records with name, type, properties, ref(key) and refs(key); profile.style and the labeller / context / template / sequence lookups read it by name. Labels are Kaleidl::Label objects (value, reference, hierarchical, position, labeller_id).',
    code: `require "kaleidl"

profile = Kaleidl.load_profile("iso_iec_label_style.yaml")

# An element carrying a context declares where a labeling scope starts;
# descendants inherit the nearest one.
tree = Kaleidl::ContentElement.new(
  id: "doc", type: "document", context: "DocumentContext",
  children: [
    Kaleidl::ContentElement.new(
      id: "scope", type: "clause", context: "ClauseContext",
      children: [
        Kaleidl::ContentElement.new(
          id: "general", type: "subclause", context: "ClauseContext"
        )
      ]
    )
  ]
)

labels = Kaleidl::Engine.new(profile).label(tree).labels_by_element_id
puts "#{labels['scope'].value} | #{labels['scope'].reference}"
puts "#{labels['general'].value} | #{labels['general'].reference}"`,
    output: `1 | Clause 1
1.1 | 1.1`,
  },
  {
    id: 'python',
    label: 'Python',
    install: 'pip install kaleidl',
    registry: { label: 'PyPI', href: 'https://pypi.org/project/kaleidl/' },
    repo: { label: 'kaleidl-py', href: 'https://github.com/kaleidl/kaleidl-py' },
    note: 'Native wheels over the Rust core, with a pure-Python fallback (KALEIDL_PURE=1) — the labels are identical either way. load_profile accepts .yaml/.yml and .lml.',
    code: `from kaleidl import Engine, Element, load_profile

profile = load_profile("iso_iec_label_style.yaml")

# An element carrying a context declares where a labeling scope starts;
# descendants inherit the nearest one.
tree = Element(
    type="document",
    id="doc",
    context="DocumentContext",
    children=[
        Element(
            type="clause",
            id="scope",
            context="ClauseContext",
            children=[Element(type="subclause", id="general", context="ClauseContext")],
        ),
    ],
)

labels = Engine(profile).label(tree).result.labels_by_element_id()
print(labels["scope"].value, "|", labels["scope"].reference)
print(labels["general"].value, "|", labels["general"].reference)`,
    output: `1 | Clause 1
1.1 | 1.1`,
  },
  {
    id: 'rust',
    label: 'Rust',
    install: 'cargo add kaleidl',
    registry: { label: 'crates.io', href: 'https://crates.io/crates/kaleidl' },
    repo: { label: 'kaleidl-rs', href: 'https://github.com/kaleidl/kaleidl-rs' },
    note: 'The core engine crate every runtime is checked against. Engine::new takes the profile and a labels map; result().labels_by_element_id() keys the labels by element id. Plural selectors need the CLDR tables — point RHOELLA_CLDR_DATA at a rhoella-cldr checkout (see the kaleidl-rs README).',
    code: `use std::collections::HashMap;

use kaleidl::{load_profile, Element, Engine};

fn element(etype: &str, id: &str, context: &str) -> Element {
    Element {
        etype: etype.into(),
        id: id.into(),
        context: Some(context.into()),
        definition: None,
        number: None,
        children: Vec::new(),
    }
}

fn main() {
    let profile = load_profile("iso_iec_label_style.yaml").unwrap();

    // An element carrying a context declares where a labeling scope
    // starts; descendants inherit the nearest one.
    let mut scope = element("clause", "scope", "ClauseContext");
    scope.add_child(element("subclause", "general", "ClauseContext"));
    let mut doc = element("document", "doc", "DocumentContext");
    doc.add_child(scope);

    let mut engine = Engine::new(profile, HashMap::new()).unwrap();
    engine.label(&doc).unwrap();

    let labels = engine.result().labels_by_element_id();
    println!("{} | {}", labels["scope"].value, labels["scope"].reference);
    println!("{} | {}", labels["general"].value, labels["general"].reference);
}`,
    output: `1 | Clause 1
1.1 | 1.1`,
  },
  {
    id: 'ts',
    label: 'TypeScript',
    install: 'npm install kaleidl',
    registry: { label: 'npm', href: 'https://www.npmjs.com/package/kaleidl' },
    repo: { label: 'kaleidl-ts', href: 'https://github.com/kaleidl/kaleidl-ts' },
    note: 'Two entry points: kaleidl (the browser-pure core — it powers this site’s playground) and kaleidl/node (the file loaders).',
    code: `import { Engine, Element } from "kaleidl";
import { loadProfileFile } from "kaleidl/node";

const profile = loadProfileFile("iso_iec_label_style.yaml");

// An element carrying a context declares where a labeling scope starts;
// descendants inherit the nearest one.
const tree = new Element({
  type: "document",
  id: "doc",
  context: "DocumentContext",
  children: [
    new Element({
      type: "clause",
      id: "scope",
      context: "ClauseContext",
      children: [
        new Element({ type: "subclause", id: "general", context: "ClauseContext" }),
      ],
    }),
  ],
});

const labels = new Engine(profile).label(tree).result.labelsByElementId();
console.log(labels["scope"].value, "|", labels["scope"].reference);
console.log(labels["general"].value, "|", labels["general"].reference);`,
    output: `1 | Clause 1
1.1 | 1.1`,
  },
]

export const TYPED_RUBY_CODE = `profile = Kaleidl.load_profile("iso_iec_label_style.yaml")

profile.instances                    # => [Kaleidl::Instance, ...]
profile.style                        # => the LabelStyle instance
profile.labeller("ClauseLabeller")   # => the Labeller instance (or nil)
profile.labeller_by_id("clause_labeller")
profile.context("DocumentContext")
profile.template("ClauseLabelTemplate")
profile.sequence("DecimalNumericSequence")

labeller = profile.labeller("ClauseLabeller")
labeller.properties["id"]            # => "clause_labeller"
labeller.ref("sequence")             # => "DecimalNumericSequence"
labeller.refs("template")            # => ["ClauseLabelTemplate"]`
