CREATE TABLE IF NOT EXISTS leaderboard (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  mode TEXT NOT NULL,
  company_name TEXT NOT NULL,
  final_assets REAL NOT NULL,
  op_grade TEXT NOT NULL,
  mgmt_grade TEXT NOT NULL,
  ending_title TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_leaderboard_mode_rank
  ON leaderboard (mode, final_assets DESC, created_at ASC);
