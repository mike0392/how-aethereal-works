interface D1Result<T = Record<string, unknown>> {
  results: T[];
  success: boolean;
  meta: {
    changes?: number;
    last_row_id?: number;
  };
}

interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  all<T = Record<string, unknown>>(): Promise<D1Result<T>>;
  run(): Promise<D1Result>;
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
  exec(query: string): Promise<unknown>;
}

interface Env {
  DB: D1Database;
}

type LeaderboardMode = 'NORMAL' | 'DARK' | 'ROYAL' | 'HERO';
type Grade = 'S' | 'A' | 'B' | 'C' | 'D';

const VALID_MODES = new Set<LeaderboardMode>(['NORMAL', 'DARK', 'ROYAL', 'HERO']);
const VALID_GRADES = new Set<Grade>(['S', 'A', 'B', 'C', 'D']);
const MAX_PER_MODE = 10;

interface LeaderboardRow {
  id: number;
  mode: LeaderboardMode;
  company_name: string;
  final_assets: number;
  op_grade: Grade;
  mgmt_grade: Grade;
  ending_title: string;
  created_at: string;
}

let schemaReady = false;

async function ensureSchema(db: D1Database): Promise<void> {
  if (schemaReady) return;
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS leaderboard (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        mode TEXT NOT NULL,
        company_name TEXT NOT NULL,
        final_assets REAL NOT NULL,
        op_grade TEXT NOT NULL,
        mgmt_grade TEXT NOT NULL,
        ending_title TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      )`,
    )
    .run();
  await db
    .prepare(
      `CREATE INDEX IF NOT EXISTS idx_leaderboard_mode_rank
        ON leaderboard (mode, final_assets DESC, created_at ASC)`,
    )
    .run();
  schemaReady = true;
}

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept',
  'Access-Control-Max-Age': '86400',
};

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...CORS_HEADERS,
    },
  });
}

function sanitizeText(raw: unknown, maxLen: number, fallback: string): string {
  if (typeof raw !== 'string') return fallback;
  const cleaned = raw.replace(/[\r\n\t]+/g, ' ').trim().slice(0, maxLen);
  return cleaned.length > 0 ? cleaned : fallback;
}

async function queryTopByMode(
  db: D1Database,
  mode: LeaderboardMode,
): Promise<LeaderboardRow[]> {
  const { results } = await db
    .prepare(
      `SELECT id, mode, company_name, final_assets, op_grade, mgmt_grade, ending_title, created_at
       FROM leaderboard
       WHERE mode = ?1
       ORDER BY final_assets DESC, created_at ASC, id ASC
       LIMIT ?2`,
    )
    .bind(mode, MAX_PER_MODE)
    .all<LeaderboardRow>();
  return results ?? [];
}

async function pruneModeToTop10(
  db: D1Database,
  mode: LeaderboardMode,
): Promise<void> {
  await db
    .prepare(
      `DELETE FROM leaderboard
       WHERE mode = ?1
         AND id NOT IN (
           SELECT id FROM leaderboard
           WHERE mode = ?1
           ORDER BY final_assets DESC, created_at ASC, id ASC
           LIMIT ?2
         )`,
    )
    .bind(mode, MAX_PER_MODE)
    .run();
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname !== '/api/leaderboard') {
      return jsonResponse({ error: 'Not Found' }, 404);
    }

    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: CORS_HEADERS,
      });
    }

    if (!env.DB) {
      console.error(JSON.stringify({ event: 'leaderboard_missing_db_binding' }));
      return jsonResponse(
        { error: '数据库未绑定，请检查 Cloudflare D1 配置。' },
        500,
      );
    }

    try {
      await ensureSchema(env.DB);

      if (request.method === 'GET') {
        const modeParam = (url.searchParams.get('mode') ?? 'ALL').toUpperCase();

        if (modeParam === 'ALL') {
          const [NORMAL, DARK, ROYAL, HERO] = await Promise.all([
            queryTopByMode(env.DB, 'NORMAL'),
            queryTopByMode(env.DB, 'DARK'),
            queryTopByMode(env.DB, 'ROYAL'),
            queryTopByMode(env.DB, 'HERO'),
          ]);
          return jsonResponse({
            ok: true,
            boards: { NORMAL, DARK, ROYAL, HERO },
          });
        }

        if (!VALID_MODES.has(modeParam as LeaderboardMode)) {
          return jsonResponse({ error: '无效的游戏模式参数' }, 400);
        }

        const entries = await queryTopByMode(
          env.DB,
          modeParam as LeaderboardMode,
        );
        return jsonResponse({
          ok: true,
          mode: modeParam,
          entries,
        });
      }

      if (request.method === 'POST') {
        let body: Record<string, unknown>;
        try {
          body = (await request.json()) as Record<string, unknown>;
        } catch {
          return jsonResponse({ error: '请求体必须为有效 JSON' }, 400);
        }

        const modeRaw =
          typeof body.mode === 'string' ? body.mode.toUpperCase() : '';
        if (!VALID_MODES.has(modeRaw as LeaderboardMode)) {
          return jsonResponse({ error: '无效的游戏模式' }, 400);
        }
        const mode = modeRaw as LeaderboardMode;

        const opGradeRaw =
          typeof body.opGrade === 'string' ? body.opGrade.toUpperCase() : '';
        const mgmtGradeRaw =
          typeof body.mgmtGrade === 'string'
            ? body.mgmtGrade.toUpperCase()
            : '';
        if (
          !VALID_GRADES.has(opGradeRaw as Grade) ||
          !VALID_GRADES.has(mgmtGradeRaw as Grade)
        ) {
          return jsonResponse({ error: '无效的评价等级' }, 400);
        }

        const rawAssets = Number(body.finalAssets);
        if (
          !Number.isFinite(rawAssets) ||
          rawAssets < -100000 ||
          rawAssets > 10000000
        ) {
          return jsonResponse({ error: '最终现金资产数值超出合理范围' }, 400);
        }
        const finalAssets = Math.round(rawAssets * 100) / 100;

        const companyName = sanitizeText(body.companyName, 24, 'Aethereal');
        const endingTitle = sanitizeText(body.endingTitle, 40, '24月通关');

        const insertRes = await env.DB.prepare(
          `INSERT INTO leaderboard (mode, company_name, final_assets, op_grade, mgmt_grade, ending_title)
           VALUES (?1, ?2, ?3, ?4, ?5, ?6)`,
        )
          .bind(
            mode,
            companyName,
            finalAssets,
            opGradeRaw,
            mgmtGradeRaw,
            endingTitle,
          )
          .run();

        const insertedId = insertRes.meta?.last_row_id ?? -1;

        await pruneModeToTop10(env.DB, mode);
        const entries = await queryTopByMode(env.DB, mode);
        const rankIndex = entries.findIndex((row) => row.id === insertedId);
        const qualified = rankIndex >= 0;

        console.log(
          JSON.stringify({
            event: 'leaderboard_submit',
            mode,
            companyName,
            finalAssets,
            opGrade: opGradeRaw,
            mgmtGrade: mgmtGradeRaw,
            qualified,
            rank: qualified ? rankIndex + 1 : null,
          }),
        );

        return jsonResponse({
          ok: true,
          mode,
          qualified,
          rank: qualified ? rankIndex + 1 : null,
          entryId: qualified ? insertedId : null,
          entries,
        });
      }

      return jsonResponse({ error: 'Method Not Allowed' }, 405);
    } catch (err) {
      console.error(
        JSON.stringify({
          event: 'leaderboard_error',
          message: err instanceof Error ? err.message : String(err),
        }),
      );
      return jsonResponse(
        { error: '排行榜服务暂时不可用，请稍后重试。' },
        500,
      );
    }
  },
};
