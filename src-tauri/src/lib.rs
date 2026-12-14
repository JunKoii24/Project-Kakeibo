mod city;
mod db;
mod finance;
mod models;
mod planner;
mod pomodoro;
mod settings;

use db::{init_connection, DbState};
use std::sync::Mutex;
use tauri::Manager;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_dialog::init())
        .setup(|app| {
            let app_data_dir = app
                .path()
                .app_data_dir()
                .map_err(|e| format!("Cannot resolve app data dir: {e}"))?;
            let db_path = app_data_dir.join("kakeibo.db");
            let conn = init_connection(&db_path)?;
            app.manage(DbState {
                conn: Mutex::new(conn),
                db_path,
            });
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            // Finance
            finance::list_categories,
            finance::list_transactions,
            finance::create_transaction,
            finance::update_transaction,
            finance::delete_transaction,
            finance::list_savings_goals,
            finance::create_savings_goal,
            finance::update_savings_goal,
            finance::delete_savings_goal,
            finance::deposit_savings,
            finance::withdraw_savings,
            finance::complete_savings_goal,
            // Planner
            planner::list_events,
            planner::create_event,
            planner::update_event,
            planner::delete_event,
            planner::list_assignments,
            planner::create_assignment,
            planner::update_assignment,
            planner::delete_assignment,
            // Pomodoro
            pomodoro::get_active_pomodoro,
            pomodoro::save_active_pomodoro,
            pomodoro::clear_active_pomodoro,
            pomodoro::list_pomodoro_sessions,
            pomodoro::complete_pomodoro_session,
            // City
            city::get_city_state,
            city::place_building,
            city::move_building,
            city::upgrade_building,
            city::remove_building,
            city::complete_chapter,
            // Settings & Backup
            settings::get_settings,
            settings::update_settings,
            settings::backup_database,
            settings::restore_database,
            settings::export_finance_csv,
        ])
        .run(tauri::generate_context!())
        .expect("error while running Project Kakeibo");
}
