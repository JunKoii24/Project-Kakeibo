use crate::db::{configure_and_migrate, DbState};
use crate::models::AppSettings;
use rusqlite::{params, Connection};
use std::collections::HashMap;
use std::fs;
use std::path::PathBuf;
use tauri::State;

pub fn load_settings_from_conn(conn: &Connection) -> Result<AppSettings, String> {
    let mut stmt = conn
        .prepare("SELECT key, value FROM settings")
        .map_err(|e| e.to_string())?;
    let map: HashMap<String, String> = stmt
        .query_map([], |r| Ok((r.get::<_, String>(0)?, r.get::<_, String>(1)?)))
        .map_err(|e| e.to_string())?
        .collect::<Result<HashMap<_, _>, _>>()
        .map_err(|e| e.to_string())?;

    let mut s = AppSettings::default();
    if let Some(v) = map.get("theme") { s.theme = v.clone(); }
    if let Some(v) = map.get("language") { s.language = v.clone(); }
    if let Some(v) = map.get("initialBalance").and_then(|v| v.parse().ok()) { s.initial_balance = v; }
    if let Some(v) = map.get("focusMinutes").and_then(|v| v.parse().ok()) { s.focus_minutes = v; }
    if let Some(v) = map.get("shortBreakMinutes").and_then(|v| v.parse().ok()) { s.short_break_minutes = v; }
    if let Some(v) = map.get("longBreakMinutes").and_then(|v| v.parse().ok()) { s.long_break_minutes = v; }
    if let Some(v) = map.get("deepFocusMinutes").and_then(|v| v.parse().ok()) { s.deep_focus_minutes = v; }
    if let Some(v) = map.get("rewardEnergyPerMin").and_then(|v| v.parse().ok()) { s.reward_energy_per_min = v; }
    if let Some(v) = map.get("rewardCoinsPerMin").and_then(|v| v.parse().ok()) { s.reward_coins_per_min = v; }
    if let Some(v) = map.get("rewardXpPerMin").and_then(|v| v.parse().ok()) { s.reward_xp_per_min = v; }
    if let Some(v) = map.get("autoSwitchPomodoro").and_then(|v| v.parse().ok()) { s.auto_switch_pomodoro = v; }
    if let Some(v) = map.get("lockCityDuringFocus").and_then(|v| v.parse().ok()) { s.lock_city_during_focus = v; }
    if let Some(v) = map.get("notificationsEnabled").and_then(|v| v.parse().ok()) { s.notifications_enabled = v; }
    if let Some(v) = map.get("graphicsQuality") { s.graphics_quality = v.clone(); }
    if let Some(v) = map.get("fpsLimit").and_then(|v| v.parse().ok()) { s.fps_limit = v; }
    if let Some(v) = map.get("ambientEffectsEnabled").and_then(|v| v.parse().ok()) { s.ambient_effects_enabled = v; }
    if let Some(v) = map.get("ambientSoundEnabled").and_then(|v| v.parse().ok()) { s.ambient_sound_enabled = v; }
    if let Some(v) = map.get("timeOfDay") { s.time_of_day = v.clone(); }
    Ok(s)
}

#[tauri::command]
pub fn get_settings(state: State<DbState>) -> Result<AppSettings, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    load_settings_from_conn(&conn)
}

#[tauri::command]
pub fn update_settings(state: State<DbState>, settings: AppSettings) -> Result<AppSettings, String> {
    let mut conn = state.conn.lock().map_err(|e| e.to_string())?;
    let tx = conn.transaction().map_err(|e| e.to_string())?;

    let pairs = [
        ("theme", settings.theme.clone()),
        ("language", settings.language.clone()),
        ("initialBalance", settings.initial_balance.to_string()),
        ("focusMinutes", settings.focus_minutes.to_string()),
        ("shortBreakMinutes", settings.short_break_minutes.to_string()),
        ("longBreakMinutes", settings.long_break_minutes.to_string()),
        ("deepFocusMinutes", settings.deep_focus_minutes.to_string()),
        ("rewardEnergyPerMin", settings.reward_energy_per_min.to_string()),
        ("rewardCoinsPerMin", settings.reward_coins_per_min.to_string()),
        ("rewardXpPerMin", settings.reward_xp_per_min.to_string()),
        ("autoSwitchPomodoro", settings.auto_switch_pomodoro.to_string()),
        ("lockCityDuringFocus", settings.lock_city_during_focus.to_string()),
        ("notificationsEnabled", settings.notifications_enabled.to_string()),
        ("graphicsQuality", settings.graphics_quality.clone()),
        ("fpsLimit", settings.fps_limit.to_string()),
        ("ambientEffectsEnabled", settings.ambient_effects_enabled.to_string()),
        ("ambientSoundEnabled", settings.ambient_sound_enabled.to_string()),
        ("timeOfDay", settings.time_of_day.clone()),
    ];

    for (k, v) in pairs {
        tx.execute(
            "INSERT INTO settings (key, value) VALUES (?1, ?2) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
            params![k, v],
        )
        .map_err(|e| e.to_string())?;
    }

    tx.commit().map_err(|e| e.to_string())?;
    Ok(settings)
}

#[tauri::command]
pub fn backup_database(state: State<DbState>, target_path: String) -> Result<(), String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    let dst = PathBuf::from(&target_path);
    if dst.exists() {
        fs::remove_file(&dst).map_err(|e| e.to_string())?;
    }
    conn.execute("VACUUM INTO ?1", params![target_path])
        .map_err(|e| format!("Lỗi sao lưu SQLite: {e}"))?;
    Ok(())
}

#[tauri::command]
pub fn restore_database(state: State<DbState>, source_path: String) -> Result<(), String> {
    let src = PathBuf::from(&source_path);
    if !src.exists() {
        return Err("File sao lưu không tồn tại".to_string());
    }
    let test_conn = Connection::open(&src).map_err(|e| format!("File SQLite không hợp lệ: {e}"))?;
    let integrity: String = test_conn
        .query_row("PRAGMA integrity_check", [], |r| r.get(0))
        .map_err(|e| format!("Kiểm tra toàn vẹn thất bại: {e}"))?;
    if integrity != "ok" {
        return Err("File sao lưu bị hỏng".to_string());
    }
    drop(test_conn);

    let mut conn_guard = state.conn.lock().map_err(|e| e.to_string())?;
    // Replace active connection by restoring into a fresh connection over db_path
    fs::copy(&src, &state.db_path).map_err(|e| format!("Không thể ghi đè database: {e}"))?;
    let reopened = Connection::open(&state.db_path).map_err(|e| e.to_string())?;
    configure_and_migrate(&reopened)?;
    *conn_guard = reopened;
    Ok(())
}

#[tauri::command]
pub fn export_finance_csv(state: State<DbState>, target_path: String) -> Result<(), String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    let mut stmt = conn
        .prepare(
            "SELECT t.date, t.kind, c.name, t.amount, t.note
             FROM transactions t
             LEFT JOIN categories c ON c.id = t.category_id
             ORDER BY t.date DESC",
        )
        .map_err(|e| e.to_string())?;

    let mut csv = String::from("\u{FEFF}Ngày,Loại,Danh mục,Số tiền (VND),Ghi chú\n");
    let rows = stmt
        .query_map([], |r| {
            Ok((
                r.get::<_, String>(0)?,
                r.get::<_, String>(1)?,
                r.get::<_, Option<String>>(2)?.unwrap_or_default(),
                r.get::<_, i64>(3)?,
                r.get::<_, String>(4)?,
            ))
        })
        .map_err(|e| e.to_string())?;

    for row in rows {
        let (date, kind, cat, amount, note) = row.map_err(|e| e.to_string())?;
        let kind_vi = if kind == "income" { "Thu" } else { "Chi" };
        let safe_note = note.replace('"', "\"\"");
        let safe_cat = cat.replace('"', "\"\"");
        csv.push_str(&format!("{date},{kind_vi},\"{safe_cat}\",{amount},\"{safe_note}\"\n"));
    }

    fs::write(&target_path, csv).map_err(|e| format!("Không thể ghi CSV: {e}"))?;
    Ok(())
}
