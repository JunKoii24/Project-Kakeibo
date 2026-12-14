use crate::db::DbState;
use crate::models::{Category, SavingsGoal, SavingsGoalInput, Transaction, TransactionInput};
use rusqlite::{params, Connection};
use tauri::State;
use uuid::Uuid;

fn compute_available_money(conn: &Connection) -> Result<i64, String> {
    let initial_balance: i64 = conn
        .query_row(
            "SELECT value FROM settings WHERE key = 'initialBalance'",
            [],
            |r| r.get::<_, String>(0),
        )
        .ok()
        .and_then(|v| v.parse::<i64>().ok())
        .unwrap_or(0);

    let total_income: i64 = conn
        .query_row(
            "SELECT COALESCE(SUM(amount), 0) FROM transactions WHERE kind = 'income'",
            [],
            |r| r.get(0),
        )
        .map_err(|e| e.to_string())?;

    let total_expense: i64 = conn
        .query_row(
            "SELECT COALESCE(SUM(amount), 0) FROM transactions WHERE kind = 'expense'",
            [],
            |r| r.get(0),
        )
        .map_err(|e| e.to_string())?;

    let total_savings: i64 = conn
        .query_row(
            "SELECT COALESCE(SUM(saved_amount), 0) FROM savings_goals",
            [],
            |r| r.get(0),
        )
        .map_err(|e| e.to_string())?;

    Ok(initial_balance + total_income - total_expense - total_savings)
}

#[tauri::command]
pub fn list_categories(state: State<DbState>) -> Result<Vec<Category>, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    let mut stmt = conn
        .prepare("SELECT id, name, kind, color, is_default FROM categories ORDER BY is_default DESC, name ASC")
        .map_err(|e| e.to_string())?;
    let rows = stmt
        .query_map([], |r| {
            Ok(Category {
                id: r.get(0)?,
                name: r.get(1)?,
                kind: r.get(2)?,
                color: r.get(3)?,
                is_default: r.get::<_, i64>(4)? != 0,
            })
        })
        .map_err(|e| e.to_string())?;
    rows.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn list_transactions(state: State<DbState>) -> Result<Vec<Transaction>, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    let mut stmt = conn
        .prepare("SELECT id, kind, amount, category_id, date, note, created_at FROM transactions ORDER BY date DESC, created_at DESC")
        .map_err(|e| e.to_string())?;
    let rows = stmt
        .query_map([], |r| {
            Ok(Transaction {
                id: r.get(0)?,
                kind: r.get(1)?,
                amount: r.get(2)?,
                category_id: r.get(3)?,
                date: r.get(4)?,
                note: r.get(5)?,
                created_at: r.get(6)?,
            })
        })
        .map_err(|e| e.to_string())?;
    rows.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn create_transaction(state: State<DbState>, input: TransactionInput) -> Result<Transaction, String> {
    let mut conn = state.conn.lock().map_err(|e| e.to_string())?;
    create_transaction_db(&mut conn, input)
}

pub fn create_transaction_db(conn: &mut Connection, input: TransactionInput) -> Result<Transaction, String> {
    if input.amount <= 0 {
        return Err("Số tiền phải lớn hơn 0".to_string());
    }
    if input.kind != "income" && input.kind != "expense" {
        return Err("Loại giao dịch không hợp lệ".to_string());
    }
    let tx_item = Transaction {
        id: Uuid::new_v4().to_string(),
        kind: input.kind,
        amount: input.amount,
        category_id: input.category_id,
        date: input.date,
        note: input.note,
        created_at: chrono::Utc::now().to_rfc3339(),
    };
    conn.execute(
        "INSERT INTO transactions (id, kind, amount, category_id, date, note, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)",
        params![
            tx_item.id,
            tx_item.kind,
            tx_item.amount,
            tx_item.category_id,
            tx_item.date,
            tx_item.note,
            tx_item.created_at
        ],
    )
    .map_err(|e| e.to_string())?;
    Ok(tx_item)
}

#[tauri::command]
pub fn update_transaction(state: State<DbState>, id: String, input: TransactionInput) -> Result<Transaction, String> {
    if input.amount <= 0 {
        return Err("Số tiền phải lớn hơn 0".to_string());
    }
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute(
        "UPDATE transactions SET kind = ?1, amount = ?2, category_id = ?3, date = ?4, note = ?5 WHERE id = ?6",
        params![input.kind, input.amount, input.category_id, input.date, input.note, id],
    )
    .map_err(|e| e.to_string())?;

    conn.query_row(
        "SELECT id, kind, amount, category_id, date, note, created_at FROM transactions WHERE id = ?1",
        params![id],
        |r| {
            Ok(Transaction {
                id: r.get(0)?,
                kind: r.get(1)?,
                amount: r.get(2)?,
                category_id: r.get(3)?,
                date: r.get(4)?,
                note: r.get(5)?,
                created_at: r.get(6)?,
            })
        },
    )
    .map_err(|e| e.to_string())
}

#[tauri::command]
pub fn delete_transaction(state: State<DbState>, id: String) -> Result<(), String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM transactions WHERE id = ?1", params![id])
        .map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
pub fn list_savings_goals(state: State<DbState>) -> Result<Vec<SavingsGoal>, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    let mut stmt = conn
        .prepare("SELECT id, name, target_amount, saved_amount, target_date, status, created_at FROM savings_goals ORDER BY status ASC, created_at DESC")
        .map_err(|e| e.to_string())?;
    let rows = stmt
        .query_map([], |r| {
            Ok(SavingsGoal {
                id: r.get(0)?,
                name: r.get(1)?,
                target_amount: r.get(2)?,
                saved_amount: r.get(3)?,
                target_date: r.get(4)?,
                status: r.get(5)?,
                created_at: r.get(6)?,
            })
        })
        .map_err(|e| e.to_string())?;
    rows.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn create_savings_goal(state: State<DbState>, input: SavingsGoalInput) -> Result<SavingsGoal, String> {
    if input.target_amount <= 0 {
        return Err("Số tiền mục tiêu phải lớn hơn 0".to_string());
    }
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    let goal = SavingsGoal {
        id: Uuid::new_v4().to_string(),
        name: input.name,
        target_amount: input.target_amount,
        saved_amount: 0,
        target_date: input.target_date,
        status: "active".to_string(),
        created_at: chrono::Utc::now().to_rfc3339(),
    };
    conn.execute(
        "INSERT INTO savings_goals (id, name, target_amount, saved_amount, target_date, status, created_at) VALUES (?1, ?2, ?3, 0, ?4, 'active', ?5)",
        params![goal.id, goal.name, goal.target_amount, goal.target_date, goal.created_at],
    )
    .map_err(|e| e.to_string())?;
    Ok(goal)
}

#[tauri::command]
pub fn update_savings_goal(state: State<DbState>, id: String, input: SavingsGoalInput) -> Result<SavingsGoal, String> {
    if input.target_amount <= 0 {
        return Err("Số tiền mục tiêu phải lớn hơn 0".to_string());
    }
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute(
        "UPDATE savings_goals SET name = ?1, target_amount = ?2, target_date = ?3 WHERE id = ?4",
        params![input.name, input.target_amount, input.target_date, id],
    )
    .map_err(|e| e.to_string())?;
    get_savings_goal_by_id(&conn, &id)
}

#[tauri::command]
pub fn delete_savings_goal(state: State<DbState>, id: String) -> Result<(), String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM savings_goals WHERE id = ?1", params![id])
        .map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
pub fn deposit_savings(state: State<DbState>, id: String, amount: i64) -> Result<SavingsGoal, String> {
    let mut conn = state.conn.lock().map_err(|e| e.to_string())?;
    deposit_savings_db(&mut conn, &id, amount)
}

pub fn deposit_savings_db(conn: &mut Connection, id: &str, amount: i64) -> Result<SavingsGoal, String> {
    if amount <= 0 {
        return Err("Số tiền nạp phải lớn hơn 0".to_string());
    }
    let tx = conn.transaction().map_err(|e| e.to_string())?;
    let available = compute_available_money(&tx)?;
    if amount > available {
        return Err("Tiền khả dụng không đủ để nạp vào mục tiêu này".to_string());
    }
    tx.execute(
        "UPDATE savings_goals SET saved_amount = saved_amount + ?1 WHERE id = ?2",
        params![amount, id],
    )
    .map_err(|e| e.to_string())?;
    tx.execute(
        "INSERT INTO savings_entries (id, goal_id, entry_type, amount, created_at) VALUES (?1, ?2, 'deposit', ?3, ?4)",
        params![Uuid::new_v4().to_string(), id, amount, chrono::Utc::now().to_rfc3339()],
    )
    .map_err(|e| e.to_string())?;
    tx.commit().map_err(|e| e.to_string())?;
    get_savings_goal_by_id(conn, id)
}

#[tauri::command]
pub fn withdraw_savings(state: State<DbState>, id: String, amount: i64) -> Result<SavingsGoal, String> {
    let mut conn = state.conn.lock().map_err(|e| e.to_string())?;
    withdraw_savings_db(&mut conn, &id, amount)
}

pub fn withdraw_savings_db(conn: &mut Connection, id: &str, amount: i64) -> Result<SavingsGoal, String> {
    if amount <= 0 {
        return Err("Số tiền rút phải lớn hơn 0".to_string());
    }
    let tx = conn.transaction().map_err(|e| e.to_string())?;
    let current: i64 = tx
        .query_row("SELECT saved_amount FROM savings_goals WHERE id = ?1", params![id], |r| r.get(0))
        .map_err(|e| e.to_string())?;
    if amount > current {
        return Err("Số tiền rút vượt quá số đã tích lũy".to_string());
    }
    tx.execute(
        "UPDATE savings_goals SET saved_amount = saved_amount - ?1 WHERE id = ?2",
        params![amount, id],
    )
    .map_err(|e| e.to_string())?;
    tx.execute(
        "INSERT INTO savings_entries (id, goal_id, entry_type, amount, created_at) VALUES (?1, ?2, 'withdraw', ?3, ?4)",
        params![Uuid::new_v4().to_string(), id, amount, chrono::Utc::now().to_rfc3339()],
    )
    .map_err(|e| e.to_string())?;
    tx.commit().map_err(|e| e.to_string())?;
    get_savings_goal_by_id(conn, id)
}

#[tauri::command]
pub fn complete_savings_goal(state: State<DbState>, id: String) -> Result<SavingsGoal, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute(
        "UPDATE savings_goals SET status = 'completed' WHERE id = ?1",
        params![id],
    )
    .map_err(|e| e.to_string())?;
    get_savings_goal_by_id(&conn, &id)
}

fn get_savings_goal_by_id(conn: &Connection, id: &str) -> Result<SavingsGoal, String> {
    conn.query_row(
        "SELECT id, name, target_amount, saved_amount, target_date, status, created_at FROM savings_goals WHERE id = ?1",
        params![id],
        |r| {
            Ok(SavingsGoal {
                id: r.get(0)?,
                name: r.get(1)?,
                target_amount: r.get(2)?,
                saved_amount: r.get(3)?,
                target_date: r.get(4)?,
                status: r.get(5)?,
                created_at: r.get(6)?,
            })
        },
    )
    .map_err(|e| e.to_string())
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::db::configure_and_migrate;

    #[test]
    fn test_finance_balance_and_savings_constraints() {
        let mut conn = Connection::open_in_memory().unwrap();
        configure_and_migrate(&conn).unwrap();

        create_transaction_db(
            &mut conn,
            TransactionInput {
                kind: "income".into(),
                amount: 1_000_000,
                category_id: "cat_income_salary".into(),
                date: "2026-12-14".into(),
                note: "Lương".into(),
            },
        )
        .unwrap();

        create_transaction_db(
            &mut conn,
            TransactionInput {
                kind: "expense".into(),
                amount: 200_000,
                category_id: "cat_food".into(),
                date: "2026-12-14".into(),
                note: "Ăn tối".into(),
            },
        )
        .unwrap();

        assert_eq!(compute_available_money(&conn).unwrap(), 800_000);

        let goal_id = Uuid::new_v4().to_string();
        conn.execute(
            "INSERT INTO savings_goals (id, name, target_amount, saved_amount, target_date, status, created_at) VALUES (?1, 'Laptop', 2000000, 0, '2027-01-01', 'active', '2026-12-14')",
            params![goal_id],
        ).unwrap();

        // Deposit exceeding available money must fail
        assert!(deposit_savings_db(&mut conn, &goal_id, 900_000).is_err());

        // Valid deposit reduces available money without altering total assets
        let goal = deposit_savings_db(&mut conn, &goal_id, 300_000).unwrap();
        assert_eq!(goal.saved_amount, 300_000);
        assert_eq!(compute_available_money(&conn).unwrap(), 500_000);

        // Withdraw exceeding saved_amount must fail
        assert!(withdraw_savings_db(&mut conn, &goal_id, 400_000).is_err());
        let goal_after = withdraw_savings_db(&mut conn, &goal_id, 100_000).unwrap();
        assert_eq!(goal_after.saved_amount, 200_000);
        assert_eq!(compute_available_money(&conn).unwrap(), 600_000);
    }
}
