use crate::city::load_city_state;
use crate::db::DbState;
use crate::models::{
    ActivePomodoro, CompletePomodoroInput, CompletePomodoroResult, PomodoroSessionRecord,
};
use crate::settings::load_settings_from_conn;
use rusqlite::{params, Connection};
use tauri::State;
use uuid::Uuid;

#[tauri::command]
pub fn get_active_pomodoro(state: State<DbState>) -> Result<Option<ActivePomodoro>, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    let payload: Option<String> = conn
        .query_row("SELECT payload FROM active_pomodoro WHERE id = 1", [], |r| r.get(0))
        .ok();
    match payload {
        Some(json_str) => {
            let parsed: ActivePomodoro = serde_json::from_str(&json_str).map_err(|e| e.to_string())?;
            Ok(Some(parsed))
        }
        None => Ok(None),
    }
}

#[tauri::command]
pub fn save_active_pomodoro(state: State<DbState>, active: ActivePomodoro) -> Result<(), String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    let payload = serde_json::to_string(&active).map_err(|e| e.to_string())?;
    conn.execute(
        "INSERT INTO active_pomodoro (id, payload) VALUES (1, ?1)
         ON CONFLICT(id) DO UPDATE SET payload = excluded.payload",
        params![payload],
    )
    .map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
pub fn clear_active_pomodoro(state: State<DbState>) -> Result<(), String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM active_pomodoro WHERE id = 1", [])
        .map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
pub fn list_pomodoro_sessions(state: State<DbState>) -> Result<Vec<PomodoroSessionRecord>, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    let mut stmt = conn
        .prepare(
            "SELECT p.id, p.mode, p.duration_minutes, p.completed_at, p.linked_assignment_id,
                    COALESCE(r.energy_earned, 0), COALESCE(r.coins_earned, 0), COALESCE(r.xp_earned, 0)
             FROM pomodoro_sessions p
             LEFT JOIN focus_rewards r ON r.session_id = p.id
             ORDER BY p.completed_at DESC
             LIMIT 100",
        )
        .map_err(|e| e.to_string())?;
    let rows = stmt
        .query_map([], |r| {
            Ok(PomodoroSessionRecord {
                id: r.get(0)?,
                mode: r.get(1)?,
                duration_minutes: r.get(2)?,
                completed_at: r.get(3)?,
                linked_assignment_id: r.get(4)?,
                energy_earned: r.get(5)?,
                coins_earned: r.get(6)?,
                xp_earned: r.get(7)?,
            })
        })
        .map_err(|e| e.to_string())?;
    rows.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn complete_pomodoro_session(
    state: State<DbState>,
    input: CompletePomodoroInput,
) -> Result<CompletePomodoroResult, String> {
    let mut conn = state.conn.lock().map_err(|e| e.to_string())?;
    complete_pomodoro_session_db(&mut conn, input)
}

pub fn complete_pomodoro_session_db(
    conn: &mut Connection,
    input: CompletePomodoroInput,
) -> Result<CompletePomodoroResult, String> {
    let settings = load_settings_from_conn(conn)?;
    let is_focus = input.mode == "focus" || input.mode == "deep_focus" || input.mode == "custom";
    let now = chrono::Utc::now().to_rfc3339();

    let tx = conn.transaction().map_err(|e| e.to_string())?;

    // Check idempotency: if session_id was already recorded, do not grant duplicate rewards
    let already_exists: bool = tx
        .query_row(
            "SELECT EXISTS(SELECT 1 FROM pomodoro_sessions WHERE id = ?1)",
            params![input.session_id],
            |r| r.get(0),
        )
        .map_err(|e| e.to_string())?;

    if already_exists {
        tx.execute("DELETE FROM active_pomodoro WHERE id = 1", [])
            .map_err(|e| e.to_string())?;
        tx.commit().map_err(|e| e.to_string())?;
        let city_state = load_city_state(conn)?;
        return Ok(CompletePomodoroResult {
            rewarded: false,
            energy_earned: 0,
            coins_earned: 0,
            xp_earned: 0,
            city_state,
        });
    }

    tx.execute(
        "INSERT INTO pomodoro_sessions (id, mode, duration_minutes, completed_at, linked_assignment_id)
         VALUES (?1, ?2, ?3, ?4, ?5)",
        params![
            input.session_id,
            input.mode,
            input.duration_minutes,
            now,
            input.linked_assignment_id
        ],
    )
    .map_err(|e| e.to_string())?;

    let mut energy_earned = 0;
    let mut coins_earned = 0;
    let mut xp_earned = 0;

    if is_focus && input.duration_minutes > 0 {
        energy_earned = input.duration_minutes * settings.reward_energy_per_min;
        coins_earned = input.duration_minutes * settings.reward_coins_per_min;
        xp_earned = input.duration_minutes * settings.reward_xp_per_min;

        tx.execute(
            "INSERT INTO focus_rewards (id, session_id, energy_earned, coins_earned, xp_earned, granted_at)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6)",
            params![
                Uuid::new_v4().to_string(),
                input.session_id,
                energy_earned,
                coins_earned,
                xp_earned,
                now
            ],
        )
        .map_err(|e| e.to_string())?;

        tx.execute(
            "UPDATE city_state SET energy = energy + ?1, coins = coins + ?2, xp = xp + ?3 WHERE id = 1",
            params![energy_earned, coins_earned, xp_earned],
        )
        .map_err(|e| e.to_string())?;

        if let Some(ref assignment_id) = input.linked_assignment_id {
            tx.execute(
                "UPDATE assignments SET focused_minutes = focused_minutes + ?1 WHERE id = ?2",
                params![input.duration_minutes, assignment_id],
            )
            .map_err(|e| e.to_string())?;
        }
    }

    tx.execute("DELETE FROM active_pomodoro WHERE id = 1", [])
        .map_err(|e| e.to_string())?;
    tx.commit().map_err(|e| e.to_string())?;

    let city_state = load_city_state(conn)?;
    Ok(CompletePomodoroResult {
        rewarded: is_focus && input.duration_minutes > 0,
        energy_earned,
        coins_earned,
        xp_earned,
        city_state,
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::db::configure_and_migrate;

    #[test]
    fn test_pomodoro_idempotent_reward() {
        let mut conn = Connection::open_in_memory().unwrap();
        configure_and_migrate(&conn).unwrap();

        let initial_city = load_city_state(&conn).unwrap();

        let input = CompletePomodoroInput {
            session_id: "sess-123".to_string(),
            mode: "focus".to_string(),
            duration_minutes: 25,
            linked_assignment_id: None,
        };

        let r1 = complete_pomodoro_session_db(&mut conn, input.clone()).unwrap();
        assert!(r1.rewarded);
        assert_eq!(r1.energy_earned, 25);
        assert_eq!(r1.coins_earned, 100);
        assert_eq!(r1.xp_earned, 25);
        assert_eq!(r1.city_state.energy, initial_city.energy + 25);
        assert_eq!(r1.city_state.coins, initial_city.coins + 100);

        // Completing the exact same session_id again must NOT grant duplicate rewards
        let r2 = complete_pomodoro_session_db(&mut conn, input).unwrap();
        assert!(!r2.rewarded);
        assert_eq!(r2.energy_earned, 0);
        assert_eq!(r2.city_state.energy, initial_city.energy + 25);
        assert_eq!(r2.city_state.coins, initial_city.coins + 100);
    }
}
