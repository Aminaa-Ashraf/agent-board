import { KeyRound, Lock, Save } from "lucide-react";
import { saveKeyBay } from "@/app/actions";
import { Shell } from "@/components/shell";
import { getSettings } from "@/lib/store";

export default function SettingsPage() {
  const settings = getSettings();

  return (
    <Shell
      title="API key"
      subtitle="Encrypted on this machine. Used only when you launch a job."
      keyOn={settings.hasKey}
      active="settings"
    >
      <form action={saveKeyBay} className="panel" style={{ maxWidth: 520 }}>
        <h2>
          <KeyRound size={16} />
          Provider
        </h2>
        <label className="field">
          Company
          <select name="provider" defaultValue={settings.provider}>
            <option value="google">Google Gemini</option>
            <option value="openai">OpenAI</option>
            <option value="anthropic">Anthropic</option>
          </select>
        </label>
        <label className="field">
          Model
          <input name="model" defaultValue={settings.model} placeholder="gpt-4o-mini" />
        </label>
        <label className="field">
          Secret
          {settings.hasKey ? " — leave blank to keep the current key" : ""}
          <input
            name="key"
            type="password"
            autoComplete="off"
            placeholder={settings.hasKey ? "•••• saved" : "sk-…"}
          />
        </label>
        <button className="btn" type="submit">
          <Save size={16} />
          Save key
        </button>
        <p className="meta" style={{ marginTop: 14 }}>
          <Lock size={13} />
          Never sent to GitHub. Stored locally with AES-256-GCM.
        </p>
      </form>
    </Shell>
  );
}
