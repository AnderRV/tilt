#!/usr/bin/env node
// Local factory loop for Tilt. No dependencies. Usage:
//   node factory/loop.mjs board              show the Kanban
//   node factory/loop.mjs run [--dry]        work the next ready ticket once
//   node factory/loop.mjs watch [minutes]    run forever, one ticket per tick (default 5 min)
//   node factory/loop.mjs answer T-003 B     answer a decision card, ticket goes back to ready
//   node factory/loop.mjs approve T-004      merge a high-risk ticket waiting for approval
import { execSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const WT = path.resolve(ROOT, '..', 'tilt-factory-worktrees');
const CFG = {
  model: process.env.FACTORY_MODEL || 'opus',
  reviewModel: process.env.FACTORY_REVIEW_MODEL || 'sonnet', // a different model reviews
  budgetUsd: process.env.FACTORY_BUDGET_USD || '3',          // per agent run
  timeoutMin: Number(process.env.FACTORY_TIMEOUT_MIN || 25),
  maxReviewRounds: 2,
  deployCmd: process.env.FACTORY_DEPLOY_CMD || '',            // e.g. "npx wrangler pages deploy dist" later
  liveUrl: process.env.FACTORY_LIVE_URL || '',
};
const COLUMNS = ['inbox', 'ready', 'building', 'needs-decision', 'needs-approval', 'live', 'failed', 'dropped'];

const sh = (cmd, cwd = ROOT) => execSync(cmd, { cwd, stdio: 'pipe', encoding: 'utf8' }).trim();
const log = (msg) => {
  const line = `${new Date().toISOString().slice(0, 16).replace('T', ' ')}  ${msg}`;
  console.log(line);
  fs.appendFileSync(path.join(ROOT, 'runs', 'log.md'), `- ${line}\n`);
};

// ---------- board ----------
function tickets() {
  return fs.readdirSync(path.join(ROOT, 'board'))
    .filter((f) => /^T-\d+\.md$/.test(f))
    .map((f) => {
      const file = path.join(ROOT, 'board', f);
      const text = fs.readFileSync(file, 'utf8');
      const meta = Object.fromEntries([...text.matchAll(/^(\w+):[ \t]*(.*?)[ \t]*(?:#.*)?$/gm)].slice(0, 8).map((m) => [m[1], m[2]]));
      return { file, text, ...meta, priority: Number(meta.priority || 100) };
    });
}
const find = (id) => tickets().find((t) => t.id === id) || die(`no ticket ${id}`);
function setStatus(t, status, note) {
  const text = fs.readFileSync(t.file, 'utf8').replace(/^status:.*$/m, `status: ${status}`);
  fs.writeFileSync(t.file, text);
  sh(`git add board && git commit -qm "board: ${t.id} → ${status}" --allow-empty`);
  log(`${t.id} → ${status}${note ? ` (${note})` : ''}`);
  snapshot({ ticket: t.id, status, note: note || '' });
}
function board() {
  const all = tickets();
  for (const c of COLUMNS) {
    const items = all.filter((t) => t.status === c).sort((a, b) => a.priority - b.priority);
    console.log(`\n${c.toUpperCase()} (${items.length})`);
    for (const t of items) console.log(`  ${t.id}  [${t.risk}]  ${t.title}`);
  }
}

// ---------- agents ----------
function claude(prompt, cwd, { model, tools, readOnly }) {
  const args = ['-p', prompt, '--model', model, '--max-budget-usd', CFG.budgetUsd,
    '--permission-mode', readOnly ? 'default' : 'acceptEdits', '--allowedTools', tools,
    '--append-system-prompt', fs.readFileSync(path.join(ROOT, 'FACTORY.md'), 'utf8'),
    '--output-format', 'stream-json', '--verbose',
    // isolation: no MCP servers or connectors, no user settings or plugins, no skills — agents see only built-in tools
    '--strict-mcp-config', '--mcp-config', '{"mcpServers":{}}', '--setting-sources', 'project', '--disable-slash-commands']; // full step-by-step transcript, kept for the video
  const r = spawnSync(process.env.CLAUDE_BIN || 'claude', args, { cwd, encoding: 'utf8', timeout: CFG.timeoutMin * 60_000, maxBuffer: 64 << 20 });
  if (r.error) throw r.error;
  return (r.stdout || '') + (r.stderr || '');
}
// cost/turns/duration of a stream-json transcript, logged for the video's numbers
function stats(out) {
  for (const l of out.split('\n').reverse()) { try { const e = JSON.parse(l); if (e.type === 'result') return { cost: e.total_cost_usd, turns: e.num_turns, ms: e.duration_ms }; } catch {} }
  return {};
}
function record(t, kind, out) {
  fs.writeFileSync(path.join(ROOT, 'runs', t.id, `${kind}-${Date.now()}.jsonl`), out);
  const st = stats(out);
  fs.appendFileSync(path.join(ROOT, 'runs', 'costs.jsonl'), JSON.stringify({ at: new Date().toISOString(), ticket: t.id, kind, ...st }) + '\n');
  log(`${t.id} ${kind}: $${(st.cost || 0).toFixed(2)}, ${st.turns} turns, ${Math.round((st.ms || 0) / 1000)}s`);
}
// final text of a stream-json transcript
function finalText(out) {
  const lines = out.split('\n').filter((l) => l.startsWith('{'));
  for (const l of lines.reverse()) { try { const e = JSON.parse(l); if (e.type === 'result') return e.result || ''; } catch {} }
  return out;
}
// every board change is a frame of the timeline the video is rendered from
function snapshot(event) {
  const cols = Object.fromEntries(COLUMNS.map((c) => [c, tickets().filter((t) => t.status === c).map((t) => t.id)]));
  fs.appendFileSync(path.join(ROOT, 'runs', 'timeline.jsonl'), JSON.stringify({ at: new Date().toISOString(), event, board: cols }) + '\n');
}
const BUILD_TOOLS = 'Read Edit Write Glob Grep Bash(npm:*) Bash(npx:*) Bash(node:*) Bash(git add:*) Bash(git commit:*) Bash(git merge:*) Bash(git status:*) Bash(git diff:*) Bash(git log:*) Bash(git show:*) Bash(mkdir:*) Bash(ls:*)';
const REVIEW_TOOLS = 'Read Glob Grep Bash(git diff:*) Bash(git log:*) Bash(npm run check:*)';

function implement(t, dir, findings = '') {
  const prompt = `Work ticket ${t.id}. Its full text:\n\n${fs.readFileSync(t.file, 'utf8')}\n\n` +
    (findings ? `A reviewer asked for these fixes; address each one, then update the report:\n${findings}\n` : '') +
    `Follow FACTORY.md. End by committing your work.`;
  record(t, 'implement', claude(prompt, dir, { model: CFG.model, tools: BUILD_TOOLS }));
}
function review(t, dir) {
  const prompt = `You are an independent reviewer. You did not write this change. Review \`git diff main...HEAD\` ` +
    `against ticket ${t.id} (Goal, Guardrails, Verification, Out of scope) and FACTORY.md:\n\n${fs.readFileSync(t.file, 'utf8')}\n\n` +
    `Check that every Verification item is really proven, not just claimed. Do not edit files.\n` +
    `Reply with ONLY a JSON object: {"verdict":"pass"|"fix","findings":["..."],"followups":["..."]}. ` +
    `findings: concrete, actionable problems in THIS change (they block a pass). ` +
    `followups: only problems a player would notice that are outside this ticket's scope; usually empty. ` +
    `Never put praise, confirmations or test-coverage nits in followups.`;
  const out = claude(prompt, dir, { model: CFG.reviewModel, tools: REVIEW_TOOLS, readOnly: true });
  record(t, 'review', out);
  const m = finalText(out).match(/\{[\s\S]*"verdict"[\s\S]*\}/);
  try { return JSON.parse(m[0]); } catch { return { verdict: 'fix', findings: ['Reviewer output was not valid JSON; re-run review.'] }; }
}
function checks(dir) {
  if (!fs.existsSync(path.join(dir, 'package.json'))) return { ok: true, out: 'no package.json yet' };
  try { sh('npm install --silent', dir); return { ok: true, out: sh('npm run check 2>&1', dir) }; }
  catch (e) { return { ok: false, out: String(e.stdout || e.message).slice(-4000) }; }
}

// ---------- the loop ----------
function worktreeFor(t) {
  const dir = path.join(WT, t.id);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(WT, { recursive: true });
    const branch = `t/${t.id}`;
    const exists = spawnSync('git', ['rev-parse', '--verify', branch], { cwd: ROOT }).status === 0;
    sh(exists ? `git worktree add "${dir}" ${branch}` : `git worktree add -b ${branch} "${dir}" main`);
  }
  return dir;
}
function nextId() {
  const n = Math.max(0, ...tickets().map((t) => Number(t.id.slice(2))));
  return `T-${String(n + 1).padStart(3, '0')}`;
}
// agents never edit board/; they propose tickets, and the loop files them in the inbox for the owner to triage
function fileTicket(title, body, from) {
  const id = nextId();
  const text = `---\nid: ${id}\ntitle: ${title.replace(/\n/g, ' ').slice(0, 80)}\nstatus: inbox\nrisk: low\ndepends:\npriority: 200\n---\n\n${body.trim()}\n\n_Filed automatically from ${from}._\n\n## Decisions\n`;
  fs.writeFileSync(path.join(ROOT, 'board', `${id}.md`), text);
  sh(`git add board && git commit -qm "board: ${id} filed from ${from}"`);
  log(`${id} filed in inbox from ${from}: ${title.slice(0, 60)}`);
  snapshot({ ticket: id, status: 'inbox', note: `filed from ${from}` });
}
function importProposed(t, dir) {
  const d = path.join(dir, 'runs', t.id, 'new-tickets');
  if (!fs.existsSync(d)) return;
  for (const f of fs.readdirSync(d).filter((x) => x.endsWith('.md'))) {
    const text = fs.readFileSync(path.join(d, f), 'utf8');
    const title = (text.match(/^#\s+(.+)$/m) || [, f.replace(/\.md$/, '')])[1];
    fileTicket(title, text.replace(/^#\s+.+$/m, '').trim(), t.id);
  }
}
// a fresh attempt: the old branch is kept as evidence, the next run starts from main
function freshAttempt(t) {
  const dir = path.join(WT, t.id);
  if (fs.existsSync(dir)) sh(`git worktree remove --force "${dir}"`);
  if (spawnSync('git', ['rev-parse', '--verify', `t/${t.id}`], { cwd: ROOT }).status !== 0) return;
  let n = 1;
  while (spawnSync('git', ['rev-parse', '--verify', `t/${t.id}-attempt${n}`], { cwd: ROOT }).status === 0) n++;
  sh(`git branch -m t/${t.id} t/${t.id}-attempt${n}`);
}
const INFRA = /ENOENT|ETIMEDOUT|EAGAIN|spawnSync|timed out|rate limit|overloaded/i;
function decisionPending(t, dir) {
  const card = path.join(dir, 'decisions', `${t.id}.md`);
  if (!fs.existsSync(card)) return false;
  fs.mkdirSync(path.join(ROOT, 'decisions'), { recursive: true });
  fs.copyFileSync(card, path.join(ROOT, 'decisions', `${t.id}.md`));
  return true;
}
function ship(t) {
  const m = spawnSync("git", ["merge", "--no-ff", "-q", "-m", `merge ${t.id}: ${t.title}`, `t/${t.id}`], { cwd: ROOT, encoding: "utf8" }); if (m.status !== 0) throw new Error(`merge failed: ${m.stderr}`);
  sh(`git worktree remove --force "${path.join(WT, t.id)}"`);
  let live = 'merged to main';
  if (fs.existsSync(path.join(ROOT, 'package.json'))) {
    sh('npm install --silent && npm run build');
    if (CFG.deployCmd) { sh(CFG.deployCmd); live = CFG.liveUrl || 'deployed'; }
    else live = 'built to dist/ (run `npx vite preview` to see it live)';
  }
  setStatus(find(t.id), 'live', live);
  fs.appendFileSync(t.file, `\n**Live:** ${live}\n`);
}

function runOnce({ dry }) {
  if (tickets().some((t) => t.status === 'building')) return log('a ticket is already building; WIP limit is 1');
  // a ticket starts only when every ticket it depends on is live
  const all = tickets();
  const isLive = (id) => all.find((x) => x.id === id)?.status === 'live';
  const deps = (x) => (x.depends || '').split(/[\s,]+/).filter(Boolean);
  const t = all.filter((x) => x.status === 'ready' && deps(x).every(isLive)).sort((a, b) => a.priority - b.priority)[0];
  if (!t) return log('nothing ready (or waiting on dependencies)');
  if (dry) return log(`[dry] would build ${t.id} (${t.title}) in ${path.join(WT, t.id)}`);
  fs.mkdirSync(path.join(ROOT, 'runs', t.id), { recursive: true });
  setStatus(t, 'building');
  try {
    const dir = worktreeFor(t);
    let findings = '';
    for (let round = 0; round <= CFG.maxReviewRounds; round++) {
      implement(t, dir, findings);
      if (decisionPending(t, dir)) return setStatus(find(t.id), 'needs-decision', `see decisions/${t.id}.md`);
      // bring the branch up to date with main first, so a merge can never fail at ship time
      try { sh('git merge --no-edit -q main', dir); }
      catch {
        const files = spawnSync('git', ['diff', '--name-only', '--diff-filter=U'], { cwd: dir, encoding: 'utf8' }).stdout.trim();
        spawnSync('git', ['merge', '--abort'], { cwd: dir });
        log(`${t.id} conflicts with main in: ${files.replace(/\n/g, ', ')}`);
        findings = `main has moved since you started. Run \`git merge main\`, resolve the conflicts in:\n${files}\nkeeping both changes' intent, then make \`npm run check\` pass.`;
        continue;
      }
      const c = checks(dir);
      if (!c.ok) { findings = `\`npm run check\` fails:\n${c.out}`; continue; }
      const r = review(t, dir);
      log(`${t.id} review round ${round + 1}: ${r.verdict} (${r.findings?.length || 0} findings)`);
      if (r.verdict === 'pass') {
        importProposed(t, dir);
        // stopping rule: only player-visible follow-ups become tickets; the rest stays in the review transcript
        if (r.followups?.length) fileTicket(`Follow-ups from the ${t.id} review`, `The review passed ${t.id} and found player-visible issues outside its scope:\n\n${r.followups.map((f) => `- ${f}`).join('\n')}`, `${t.id} review`);
        if (t.risk === 'high') return setStatus(find(t.id), 'needs-approval', `branch t/${t.id}, see runs/${t.id}/`);
        return ship(find(t.id));
      }
      findings = r.findings.map((f) => `- ${f}`).join('\n');
    }
    setStatus(find(t.id), 'failed', `still failing after ${CFG.maxReviewRounds} fix rounds`);
  } catch (e) {
    const msg = String(e.message).slice(0, 200);
    const retried = /infra-retry/.test(fs.readFileSync(t.file, 'utf8'));
    if (INFRA.test(msg) && !retried) {
      fs.appendFileSync(t.file, `\n<!-- infra-retry: ${msg} -->\n`);
      freshAttempt(t);
      return setStatus(find(t.id), 'ready', `infrastructure error, retrying once: ${msg}`);
    }
    setStatus(find(t.id), 'failed', msg);
  }
}

function die(m) { console.error(m); process.exit(1); }
const [cmd, a, b] = process.argv.slice(2);
if (cmd === 'board') board();
else if (cmd === 'run') runOnce({ dry: a === '--dry' });
else if (cmd === 'drain') { // run until nothing is ready (stops at decisions and approvals)
  for (let i = 0; i < 20 && tickets().some((t) => t.status === 'ready'); i++) { const before = tickets().map((t) => t.status).join(); runOnce({}); if (tickets().map((t) => t.status).join() === before) break; }
  board();
}
else if (cmd === 'watch') { const tick = () => { try { runOnce({}); } catch (e) { log(`tick error: ${e.message}`); } }; tick(); setInterval(tick, Number(a || 5) * 60_000); }
else if (cmd === 'answer') {
  const t = find(a); if (!b) die('usage: answer T-xxx <letter or text>');
  const card = path.join(ROOT, 'decisions', `${t.id}.md`);
  const q = fs.existsSync(card) ? fs.readFileSync(card, 'utf8') : '';
  fs.appendFileSync(t.file, `\n### Decision ${new Date().toISOString().slice(0, 10)}\n${q}\n**Owner's answer:** ${b}\n`);
  if (fs.existsSync(card)) fs.renameSync(card, card.replace(/\.md$/, `.answered-${Date.now()}.md`));
  freshAttempt(t);
  setStatus(t, 'ready', `answered: ${b}`);
} else if (cmd === 'approve') {
  const t = find(a); if (t.status !== 'needs-approval') die(`${t.id} is ${t.status}, not needs-approval`);
  ship(t);
} else if (cmd === 'drop') {
  const t = find(a); setStatus(t, 'dropped', b || 'dropped by the owner');
} else die('usage: board | run [--dry] | watch [min] | answer T-xxx X | approve T-xxx');
