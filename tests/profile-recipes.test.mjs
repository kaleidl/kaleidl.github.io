import { describe, it } from "node:test";
import assert from "node:assert/strict";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, "..");
const jiti = createJiti(fileURLToPath(import.meta.url));

const { profileRecipes } = await jiti.import(path.join(ROOT, "src", "lib", "profile-recipes.ts"));

const SAMPLE_YAML = 'schema: mn112/1\ninstances:\n- name: Demo\n  type: LabelStyle\n  properties:\n    name: "Demo"\n';
const SAMPLE_LML = 'instance Demo < LabelStyle {\n  name = "Demo"\n}\n';

describe("Use-this-profile recipes", () => {
  it("offers each runtime and picks the loader matching the realization", () => {
    const yaml = profileRecipes(SAMPLE_YAML, "yaml");
    const lml = profileRecipes(SAMPLE_LML, "lml");
    assert.deepEqual(yaml.map((r) => r.id), ["ruby", "python", "rust", "ts"]);
    assert.deepEqual(lml.map((r) => r.id), ["ruby", "python", "rust", "ts"]);

    const byId = (recipes, id) => recipes.find((r) => r.id === id).code;

    assert.match(byId(yaml, "ruby"), /Kaleidl\.load_yaml\(PROFILE\)/);
    assert.match(byId(lml, "ruby"), /Kaleidl\.load_lml\(PROFILE\)/);
    assert.match(byId(yaml, "python"), /from kaleidl import Element, Engine, ProfileLoader/);
    assert.match(byId(yaml, "python"), /ProfileLoader\.load_yaml\(PROFILE\)/);
    assert.match(byId(lml, "python"), /ProfileLoader\.load_lml\(PROFILE\)/);
    assert.match(byId(yaml, "rust"), /use kaleidl::\{load_yaml, Element, Engine\};/);
    assert.match(byId(lml, "rust"), /use kaleidl::\{load_lml, Element, Engine\};/);
    assert.match(byId(yaml, "ts"), /loadProfile\(PROFILE\)/);
    assert.match(byId(lml, "ts"), /await loadLml\(PROFILE\)/);
    assert.match(byId(lml, "ts"), /from "kaleidl\/node"/);
  });

  it("embeds the current profile text in every recipe", () => {
    for (const format of ["yaml", "lml"]) {
      const text = format === "yaml" ? SAMPLE_YAML : SAMPLE_LML;
      for (const recipe of profileRecipes(text, format)) {
        assert.ok(recipe.code.includes("instance"), `${recipe.id}: profile text present`);
        assert.ok(recipe.code.includes("Engine"), `${recipe.id}: engine call present`);
      }
    }
  });

  it("escapes the embedded profile for the target literal syntax", () => {
    const tricky = 'instance A < LabelTemplate {\n  pattern = "`${x}`" // "\\"\n}\n';
    const recipes = profileRecipes(tricky, "lml");
    const ts = recipes.find((r) => r.id === "ts").code;
    assert.ok(ts.includes("\\`\\${x}\\`"), "template literal escapes backticks and ${");
    const ruby = recipes.find((r) => r.id === "ruby").code;
    assert.match(ruby, /PROFILE = <<~'KALEIDL_PROFILE'\n/);
    assert.ok(ruby.includes("    pattern = \"`${x}`\""), "heredoc preserves the profile, indented");
    const py = recipes.find((r) => r.id === "python").code;
    assert.ok(py.includes('PROFILE = r"""'), "raw triple-quoted literal");
    const rust = recipes.find((r) => r.id === "rust").code;
    assert.ok(rust.includes('const PROFILE: &str = r#"'), "raw string literal");
  });

  it("picks a heredoc delimiter that does not collide with the profile", () => {
    const text = "KALEIDL_PROFILE\ninstance A < LabelStyle {\n}\n";
    const ruby = profileRecipes(text, "lml").find((r) => r.id === "ruby").code;
    assert.match(ruby, /PROFILE = <<~'KALEIDL_PROFILE_'\n/);
  });

  it("falls back to a quoted literal when a raw triple-quote would break", () => {
    const text = 'instance A < LabelTemplate {\n  pattern = """\n}\n';
    const py = profileRecipes(text, "lml").find((r) => r.id === "python").code;
    assert.ok(py.includes('PROFILE = "instance A'), "JSON-quoted fallback");
  });
});
