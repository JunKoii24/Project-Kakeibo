use rusqlite::{params, Connection};
use std::path::PathBuf;
use std::sync::Mutex;

pub struct DbState {
    pub conn: Mutex<Connection>,
    pub db_path: PathBuf,
}

pub fn init_connection(db_path: &PathBuf) -> Result<Connection, String> {
    if let Some(parent) = db_path.parent() {
        std::fs::create_dir_all(parent).map_err(|e| format!("Failed creating DB dir: {e}"))?;
    }
    let conn = Connection::open(db_path).map_err(|e| format!("Failed opening SQLite: {e}"))?;
    configure_and_migrate(&conn)?;
    Ok(conn)
}

pub fn configure_and_migrate(conn: &Connection) -> Result<(), String> {
    conn.execute_batch(
        "PRAGMA journal_mode = WAL;
         PRAGMA foreign_keys = ON;
         PRAGMA synchronous = NORMAL;",
    )
    .map_err(|e| format!("SQLite pragma error: {e}"))?;

    conn.execute_batch(
        "CREATE TABLE IF NOT EXISTS settings (
            key TEXT PRIMARY KEY,
            value TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS categories (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            kind TEXT NOT NULL CHECK(kind IN ('income', 'expense')),
            color TEXT NOT NULL,
            is_default INTEGER NOT NULL DEFAULT 0
        );

        CREATE TABLE IF NOT EXISTS transactions (
            id TEXT PRIMARY KEY,
            kind TEXT NOT NULL CHECK(kind IN ('income', 'expense')),
            amount INTEGER NOT NULL CHECK(amount > 0),
            category_id TEXT NOT NULL,
            date TEXT NOT NULL,
            note TEXT NOT NULL DEFAULT '',
            created_at TEXT NOT NULL,
            FOREIGN KEY (category_id) REFERENCES categories(id)
        );

        CREATE TABLE IF NOT EXISTS savings_goals (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            target_amount INTEGER NOT NULL CHECK(target_amount > 0),
            saved_amount INTEGER NOT NULL DEFAULT 0 CHECK(saved_amount >= 0),
            target_date TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active', 'completed')),
            created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS savings_entries (
            id TEXT PRIMARY KEY,
            goal_id TEXT NOT NULL,
            entry_type TEXT NOT NULL CHECK(entry_type IN ('deposit', 'withdraw')),
            amount INTEGER NOT NULL CHECK(amount > 0),
            created_at TEXT NOT NULL,
            FOREIGN KEY (goal_id) REFERENCES savings_goals(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS calendar_events (
            id TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            start TEXT NOT NULL,
            end TEXT NOT NULL,
            all_day INTEGER NOT NULL DEFAULT 0,
            category TEXT NOT NULL DEFAULT 'general',
            color TEXT NOT NULL DEFAULT '#D4AF72',
            location TEXT NOT NULL DEFAULT '',
            note TEXT NOT NULL DEFAULT '',
            recurrence TEXT NOT NULL DEFAULT 'none',
            reminder_minutes INTEGER NOT NULL DEFAULT 15
        );

        CREATE TABLE IF NOT EXISTS assignments (
            id TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            subject TEXT NOT NULL DEFAULT '',
            deadline TEXT NOT NULL,
            priority TEXT NOT NULL DEFAULT 'medium' CHECK(priority IN ('low', 'medium', 'high')),
            status TEXT NOT NULL DEFAULT 'todo' CHECK(status IN ('todo', 'in_progress', 'done')),
            description TEXT NOT NULL DEFAULT '',
            estimated_minutes INTEGER NOT NULL DEFAULT 60,
            focused_minutes INTEGER NOT NULL DEFAULT 0,
            created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS active_pomodoro (
            id INTEGER PRIMARY KEY CHECK(id = 1),
            payload TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS pomodoro_sessions (
            id TEXT PRIMARY KEY,
            mode TEXT NOT NULL,
            duration_minutes INTEGER NOT NULL,
            completed_at TEXT NOT NULL,
            linked_assignment_id TEXT,
            FOREIGN KEY (linked_assignment_id) REFERENCES assignments(id) ON DELETE SET NULL
        );

        CREATE TABLE IF NOT EXISTS focus_rewards (
            id TEXT PRIMARY KEY,
            session_id TEXT NOT NULL UNIQUE,
            energy_earned INTEGER NOT NULL,
            coins_earned INTEGER NOT NULL,
            xp_earned INTEGER NOT NULL,
            granted_at TEXT NOT NULL,
            FOREIGN KEY (session_id) REFERENCES pomodoro_sessions(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS city_state (
            id INTEGER PRIMARY KEY CHECK(id = 1),
            energy INTEGER NOT NULL DEFAULT 40,
            coins INTEGER NOT NULL DEFAULT 200,
            xp INTEGER NOT NULL DEFAULT 0,
            current_chapter INTEGER NOT NULL DEFAULT 1
        );

        CREATE TABLE IF NOT EXISTS city_buildings (
            id TEXT PRIMARY KEY,
            building_type TEXT NOT NULL,
            grid_x INTEGER NOT NULL,
            grid_z INTEGER NOT NULL,
            rotation INTEGER NOT NULL DEFAULT 0,
            level INTEGER NOT NULL DEFAULT 1,
            footprint_w INTEGER NOT NULL DEFAULT 1,
            footprint_d INTEGER NOT NULL DEFAULT 1,
            created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS completed_chapters (
            chapter INTEGER PRIMARY KEY,
            completed_at TEXT NOT NULL
        );",
    )
    .map_err(|e| format!("SQLite migration error: {e}"))?;

    seed_defaults(conn)?;
    Ok(())
}

fn seed_defaults(conn: &Connection) -> Result<(), String> {
    let default_categories = [
        ("cat_food", "Ăn uống", "expense", "#E57373"),
        ("cat_transport", "Đi lại", "expense", "#F0A07C"),
        ("cat_study", "Học tập", "expense", "#6495ED"),
        ("cat_shopping", "Mua sắm", "expense", "#BA87D6"),
        ("cat_living", "Sinh hoạt", "expense", "#D4AF72"),
        ("cat_entertainment", "Giải trí", "expense", "#4DB6AC"),
        ("cat_income_salary", "Thu nhập", "income", "#43B581"),
        ("cat_income_bonus", "Thưởng / Khác", "income", "#66BB6A"),
    ];

    for (id, name, kind, color) in default_categories {
        conn.execute(
            "INSERT OR IGNORE INTO categories (id, name, kind, color, is_default) VALUES (?1, ?2, ?3, ?4, 1)",
            params![id, name, kind, color],
        )
        .map_err(|e| format!("Failed seeding category: {e}"))?;
    }

    conn.execute(
        "INSERT OR IGNORE INTO city_state (id, energy, coins, xp, current_chapter) VALUES (1, 40, 200, 0, 1)",
        [],
    )
    .map_err(|e| format!("Failed seeding city_state: {e}"))?;

    let building_count: i64 = conn
        .query_row("SELECT COUNT(*) FROM city_buildings", [], |r| r.get(0))
        .map_err(|e| format!("Failed counting city_buildings: {e}"))?;

    if building_count == 0 {
        let now = chrono::Utc::now().to_rfc3339();
        conn.execute(
            "INSERT INTO city_buildings (id, building_type, grid_x, grid_z, rotation, level, created_at)
             VALUES (?1, 'sakura_tree', 7, 7, 0, 1, ?2)",
            params!["starter_sakura", now],
        )
        .map_err(|e| format!("Failed seeding starter building: {e}"))?;
    }

    Ok(())
}
