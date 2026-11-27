# Agent Board

A board for AI agent jobs. You seat your own OpenAI or Anthropic key, dispatch a job in plain English, and anything that would change a file waits on an allow / deny gate.

## Run

```bash
npm install
cp .env.example .env
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Load a key in the key bay, then try:

> Rename notes.txt to shop-key.txt

The agent can read the sandbox in `/workspace`. Writes do not land until you press **Allow write**.
