import { createCipheriv, randomBytes, scryptSync } from "crypto";
import { mkdirSync, readFileSync, writeFileSync } from "fs";
import { dirname, join } from "path";

const FILE = join(process.cwd(), "data", "board.json");
const apiKey = process.env.GEMINI_API_KEY?.trim();
if (!apiKey) {
  console.error("GEMINI_API_KEY is missing.");
  process.exit(1);
}

const secret =
  process.env.BOARD_SECRET ?? "agent-board-local-dev-secret!!";
const material = scryptSync(secret, "agent-board-key-bay", 32);
const iv = randomBytes(12);
const cipher = createCipheriv("aes-256-gcm", material, iv);
const enc = Buffer.concat([cipher.update(apiKey, "utf8"), cipher.final()]);
const tag = cipher.getAuthTag();
const encryptedKey = Buffer.concat([iv, tag, enc]).toString("base64");

let data = {
  settings: {},
  runs: [],
  nextSeq: 1,
};
try {
  data = JSON.parse(readFileSync(FILE, "utf8"));
} catch {
  // first save
}

data.settings = {
  ...data.settings,
  provider: "google",
  model: process.env.GEMINI_MODEL ?? "gemini-2.5-flash",
  encryptedKey,
};

mkdirSync(dirname(FILE), { recursive: true });
writeFileSync(FILE, JSON.stringify(data, null, 2));
console.log("Key seated for Google Gemini. hasKey=true");
