import { saveKeyBay } from "@/app/actions";
import { Shell } from "@/components/shell";
import { getSettings } from "@/lib/store";

export default function SettingsPage() {
  const settings = getSettings();

  return (
    <Shell
      title="API key"
      subtitle="Stored on this machine, encrypted. Used only to run your jobs."
      keyOn={settings.hasKey}
      active="settings"
    >
      <form action={saveKeyBay} className="panel">
        <h2>Provider</h2>
        <label className="field">
          Company
          <select name="provider" defaultValue={settings.provider}>
            <option value="openai">OpenAI</option>
            <option value="anthropic">Anthropic</option>
          </select>
        </label>
        <label className="field">
          Model
          <input
            name="model"
            defaultValue={settings.model}
            placeholder="gpt-4o-mini"
          />
        </label>
        <label className="field">
          API key
          {settings.hasKey ? " — leave blank to keep the current one" : ""}
          <input
            name="key"
            type="password"
            autoComplete="off"
            placeholder={settings.hasKey ? "•••• saved" : "sk-…"}
          />
        </label>
        <button className="btn" type="submit">
          Save key
        </button>
      </form>
    </Shell>
  );
}
