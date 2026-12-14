use crate::db::DbState;
use crate::models::{Assignment, AssignmentInput, CalendarEvent, CalendarEventInput};
use rusqlite::params;
use tauri::State;
use uuid::Uuid;

#[tauri::command]
pub fn list_events(state: State<DbState>) -> Result<Vec<CalendarEvent>, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    let mut stmt = conn
        .prepare("SELECT id, title, start, end, all_day, category, color, location, note, recurrence, reminder_minutes FROM calendar_events ORDER BY start ASC")
        .map_err(|e| e.to_string())?;
    let rows = stmt
        .query_map([], |r| {
            Ok(CalendarEvent {
                id: r.get(0)?,
                title: r.get(1)?,
                start: r.get(2)?,
                end: r.get(3)?,
                all_day: r.get::<_, i64>(4)? != 0,
                category: r.get(5)?,
                color: r.get(6)?,
                location: r.get(7)?,
                note: r.get(8)?,
                recurrence: r.get(9)?,
                reminder_minutes: r.get(10)?,
            })
        })
        .map_err(|e| e.to_string())?;
    rows.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn create_event(state: State<DbState>, input: CalendarEventInput) -> Result<CalendarEvent, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    let ev = CalendarEvent {
        id: Uuid::new_v4().to_string(),
        title: input.title,
        start: input.start,
        end: input.end,
        all_day: input.all_day,
        category: input.category,
        color: input.color,
        location: input.location,
        note: input.note,
        recurrence: input.recurrence,
        reminder_minutes: input.reminder_minutes,
    };
    conn.execute(
        "INSERT INTO calendar_events (id, title, start, end, all_day, category, color, location, note, recurrence, reminder_minutes)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11)",
        params![
            ev.id,
            ev.title,
            ev.start,
            ev.end,
            if ev.all_day { 1 } else { 0 },
            ev.category,
            ev.color,
            ev.location,
            ev.note,
            ev.recurrence,
            ev.reminder_minutes
        ],
    )
    .map_err(|e| e.to_string())?;
    Ok(ev)
}

#[tauri::command]
pub fn update_event(state: State<DbState>, id: String, input: CalendarEventInput) -> Result<CalendarEvent, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute(
        "UPDATE calendar_events SET title = ?1, start = ?2, end = ?3, all_day = ?4, category = ?5, color = ?6, location = ?7, note = ?8, recurrence = ?9, reminder_minutes = ?10 WHERE id = ?11",
        params![
            input.title,
            input.start,
            input.end,
            if input.all_day { 1 } else { 0 },
            input.category,
            input.color,
            input.location,
            input.note,
            input.recurrence,
            input.reminder_minutes,
            id
        ],
    )
    .map_err(|e| e.to_string())?;
    Ok(CalendarEvent {
        id,
        title: input.title,
        start: input.start,
        end: input.end,
        all_day: input.all_day,
        category: input.category,
        color: input.color,
        location: input.location,
        note: input.note,
        recurrence: input.recurrence,
        reminder_minutes: input.reminder_minutes,
    })
}

#[tauri::command]
pub fn delete_event(state: State<DbState>, id: String) -> Result<(), String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM calendar_events WHERE id = ?1", params![id])
        .map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
pub fn list_assignments(state: State<DbState>) -> Result<Vec<Assignment>, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    let mut stmt = conn
        .prepare("SELECT id, title, subject, deadline, priority, status, description, estimated_minutes, focused_minutes, created_at FROM assignments ORDER BY deadline ASC")
        .map_err(|e| e.to_string())?;
    let rows = stmt
        .query_map([], |r| {
            Ok(Assignment {
                id: r.get(0)?,
                title: r.get(1)?,
                subject: r.get(2)?,
                deadline: r.get(3)?,
                priority: r.get(4)?,
                status: r.get(5)?,
                description: r.get(6)?,
                estimated_minutes: r.get(7)?,
                focused_minutes: r.get(8)?,
                created_at: r.get(9)?,
            })
        })
        .map_err(|e| e.to_string())?;
    rows.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn create_assignment(state: State<DbState>, input: AssignmentInput) -> Result<Assignment, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    let item = Assignment {
        id: Uuid::new_v4().to_string(),
        title: input.title,
        subject: input.subject,
        deadline: input.deadline,
        priority: input.priority,
        status: input.status,
        description: input.description,
        estimated_minutes: input.estimated_minutes,
        focused_minutes: 0,
        created_at: chrono::Utc::now().to_rfc3339(),
    };
    conn.execute(
        "INSERT INTO assignments (id, title, subject, deadline, priority, status, description, estimated_minutes, focused_minutes, created_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, 0, ?9)",
        params![
            item.id,
            item.title,
            item.subject,
            item.deadline,
            item.priority,
            item.status,
            item.description,
            item.estimated_minutes,
            item.created_at
        ],
    )
    .map_err(|e| e.to_string())?;
    Ok(item)
}

#[tauri::command]
pub fn update_assignment(state: State<DbState>, id: String, input: AssignmentInput) -> Result<Assignment, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute(
        "UPDATE assignments SET title = ?1, subject = ?2, deadline = ?3, priority = ?4, status = ?5, description = ?6, estimated_minutes = ?7 WHERE id = ?8",
        params![
            input.title,
            input.subject,
            input.deadline,
            input.priority,
            input.status,
            input.description,
            input.estimated_minutes,
            id
        ],
    )
    .map_err(|e| e.to_string())?;
    conn.query_row(
        "SELECT id, title, subject, deadline, priority, status, description, estimated_minutes, focused_minutes, created_at FROM assignments WHERE id = ?1",
        params![id],
        |r| {
            Ok(Assignment {
                id: r.get(0)?,
                title: r.get(1)?,
                subject: r.get(2)?,
                deadline: r.get(3)?,
                priority: r.get(4)?,
                status: r.get(5)?,
                description: r.get(6)?,
                estimated_minutes: r.get(7)?,
                focused_minutes: r.get(8)?,
                created_at: r.get(9)?,
            })
        },
    )
    .map_err(|e| e.to_string())
}

#[tauri::command]
pub fn delete_assignment(state: State<DbState>, id: String) -> Result<(), String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM assignments WHERE id = ?1", params![id])
        .map_err(|e| e.to_string())?;
    Ok(())
}
