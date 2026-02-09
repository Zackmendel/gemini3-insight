import fs from 'fs';
import path from 'path';
import os from 'os';

export interface Session {
  sessionId: string;
  updatedAt: number;
  label?: string;
  model?: string;
  inputTokens?: number;
  outputTokens?: number;
  totalTokens?: number;
  sessionFile: string;
}

export interface OpenClawEvent {
  type: string;
  timestamp: string;
  id: string;
  parentId?: string | null;
  [key: string]: any;
}

const OPENCLAW_ROOT = process.env.OPENCLAW_PATH || (fs.existsSync(path.join(process.cwd(), 'data', '.openclaw')) 
  ? path.join(process.cwd(), 'data', '.openclaw') 
  : path.join(os.homedir(), '.openclaw'));

export async function getSessions(): Promise<Record<string, Session>> {
  const sessionsPath = path.join(OPENCLAW_ROOT, 'agents/main/sessions/sessions.json');
  if (!fs.existsSync(sessionsPath)) return {};
  return JSON.parse(fs.readFileSync(sessionsPath, 'utf-8'));
}

export async function getSessionActivity(sessionId: string): Promise<OpenClawEvent[]> {
  const sessionFile = path.join(OPENCLAW_ROOT, 'agents/main/sessions', `${sessionId}.jsonl`);
  if (!fs.existsSync(sessionFile)) return [];
  return fs.readFileSync(sessionFile, 'utf-8').split('\n')
    .filter(line => line.trim() !== '')
    .map(line => JSON.parse(line));
}
