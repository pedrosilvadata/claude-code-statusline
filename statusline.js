#!/usr/bin/env node
// Status line do Claude Code.
// Lê o JSON que o Claude Code envia pelo stdin e imprime uma linha:
// modelo | ctx | custo | cache | alerta >200k | pasta | nome da sessão
//
// Sem dependências. Não acessa a rede e não executa comandos.
// A única escrita em disco é opcional: uma cópia do último JSON recebido em
// ~/.claude/statusline-last-input.json (para consultar ttl e expires_at do cache).
// Para desligar, defina STATUSLINE_SAVE_INPUT=0.

const fs = require('fs');
const os = require('os');
const path = require('path');

const C = {
  reset: '\x1b[0m',
  dim: '\x1b[2m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  cyan: '\x1b[36m',
};

function readStdin() {
  try {
    return fs.readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

function saveLastInput(raw) {
  if (process.env.STATUSLINE_SAVE_INPUT === '0') return;
  try {
    const file = path.join(os.homedir(), '.claude', 'statusline-last-input.json');
    fs.writeFileSync(file, raw);
  } catch {
    // Falha ao gravar não deve quebrar a status line.
  }
}

function ctxColor(pct) {
  if (pct >= 70) return C.red;
  if (pct >= 50) return C.yellow;
  return C.green;
}

function build(data) {
  const parts = [];

  const model = data.model && data.model.display_name;
  if (model) parts.push(model);

  const ctx = data.context_window && data.context_window.used_percentage;
  if (typeof ctx === 'number') {
    const pct = Math.round(ctx);
    parts.push(`${ctxColor(pct)}ctx: ${pct}%${C.reset}`);
  }

  const cost = data.cost && data.cost.total_cost_usd;
  if (typeof cost === 'number') {
    parts.push(`${C.yellow}$${cost.toFixed(2)}${C.reset}`);
  }

  const cache = data.prompt_cache;
  if (cache && typeof cache.hit_ratio === 'number') {
    const pct = Math.round(cache.hit_ratio * 100);
    const cold = cache.warm === false ? ' (frio)' : '';
    parts.push(`${C.cyan}cache: ${pct}%${cold}${C.reset}`);
  }

  if (data.exceeds_200k_tokens === true) {
    parts.push(`${C.red}⚠ contexto >200k${C.reset}`);
  }

  const dir = data.workspace && data.workspace.current_dir;
  if (dir) parts.push(`${C.dim}${path.basename(dir)}${C.reset}`);

  if (data.session_name) parts.push(`${C.dim}${data.session_name}${C.reset}`);

  return parts.join(' | ');
}

const raw = readStdin();
let data = {};
try {
  data = JSON.parse(raw);
  saveLastInput(raw);
} catch {
  data = {};
}
process.stdout.write(build(data) + '\n');
