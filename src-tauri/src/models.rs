use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AppSettings {
    pub theme: String,
    pub language: String,
    pub initial_balance: i64,
    pub focus_minutes: i64,
    pub short_break_minutes: i64,
    pub long_break_minutes: i64,
    pub deep_focus_minutes: i64,
    pub reward_energy_per_min: i64,
    pub reward_coins_per_min: i64,
    pub reward_xp_per_min: i64,
    pub auto_switch_pomodoro: bool,
    pub lock_city_during_focus: bool,
    pub notifications_enabled: bool,
    pub graphics_quality: String,
    pub fps_limit: i64,
    pub ambient_effects_enabled: bool,
    pub ambient_sound_enabled: bool,
    pub time_of_day: String,
}

impl Default for AppSettings {
    fn default() -> Self {
        Self {
            theme: "system".to_string(),
            language: "vi".to_string(),
            initial_balance: 0,
            focus_minutes: 25,
            short_break_minutes: 5,
            long_break_minutes: 15,
            deep_focus_minutes: 50,
            reward_energy_per_min: 1,
            reward_coins_per_min: 4,
            reward_xp_per_min: 1,
            auto_switch_pomodoro: false,
            lock_city_during_focus: true,
            notifications_enabled: true,
            graphics_quality: "medium".to_string(),
            fps_limit: 60,
            ambient_effects_enabled: true,
            ambient_sound_enabled: false,
            time_of_day: "auto".to_string(),
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Category {
    pub id: String,
    pub name: String,
    pub kind: String, // "income" | "expense"
    pub color: String,
    pub is_default: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Transaction {
    pub id: String,
    pub kind: String, // "income" | "expense"
    pub amount: i64,
    pub category_id: String,
    pub date: String, // YYYY-MM-DD
    pub note: String,
    pub created_at: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct TransactionInput {
    pub kind: String,
    pub amount: i64,
    pub category_id: String,
    pub date: String,
    pub note: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SavingsGoal {
    pub id: String,
    pub name: String,
    pub target_amount: i64,
    pub saved_amount: i64,
    pub target_date: String,
    pub status: String, // "active" | "completed"
    pub created_at: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SavingsGoalInput {
    pub name: String,
    pub target_amount: i64,
    pub target_date: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CalendarEvent {
    pub id: String,
    pub title: String,
    pub start: String,
    pub end: String,
    pub all_day: bool,
    pub category: String,
    pub color: String,
    pub location: String,
    pub note: String,
    pub recurrence: String, // "none" | "daily" | "weekly" | "monthly"
    pub reminder_minutes: i64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CalendarEventInput {
    pub title: String,
    pub start: String,
    pub end: String,
    pub all_day: bool,
    pub category: String,
    pub color: String,
    pub location: String,
    pub note: String,
    pub recurrence: String,
    pub reminder_minutes: i64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Assignment {
    pub id: String,
    pub title: String,
    pub subject: String,
    pub deadline: String,
    pub priority: String, // "low" | "medium" | "high"
    pub status: String,   // "todo" | "in_progress" | "done"
    pub description: String,
    pub estimated_minutes: i64,
    pub focused_minutes: i64,
    pub created_at: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AssignmentInput {
    pub title: String,
    pub subject: String,
    pub deadline: String,
    pub priority: String,
    pub status: String,
    pub description: String,
    pub estimated_minutes: i64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ActivePomodoro {
    pub session_id: String,
    pub mode: String, // "focus" | "short_break" | "long_break" | "deep_focus" | "custom"
    pub duration_minutes: i64,
    pub started_at_ms: i64,
    pub accumulated_paused_ms: i64,
    pub paused_at_ms: Option<i64>,
    pub status: String, // "running" | "paused"
    pub linked_assignment_id: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PomodoroSessionRecord {
    pub id: String,
    pub mode: String,
    pub duration_minutes: i64,
    pub completed_at: String,
    pub linked_assignment_id: Option<String>,
    pub energy_earned: i64,
    pub coins_earned: i64,
    pub xp_earned: i64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CompletePomodoroInput {
    pub session_id: String,
    pub mode: String,
    pub duration_minutes: i64,
    pub linked_assignment_id: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CompletePomodoroResult {
    pub rewarded: bool,
    pub energy_earned: i64,
    pub coins_earned: i64,
    pub xp_earned: i64,
    pub city_state: CityState,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CityBuilding {
    pub id: String,
    pub building_type: String,
    pub grid_x: i64,
    pub grid_z: i64,
    pub rotation: i64,
    pub level: i64,
    pub created_at: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CityState {
    pub energy: i64,
    pub coins: i64,
    pub xp: i64,
    pub current_chapter: i64,
    pub completed_chapters: Vec<i64>,
    pub buildings: Vec<CityBuilding>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PlaceBuildingInput {
    pub building_type: String,
    pub grid_x: i64,
    pub grid_z: i64,
    pub rotation: i64,
    pub cost_energy: i64,
    pub cost_coins: i64,
    pub footprint_w: i64,
    pub footprint_d: i64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct MoveBuildingInput {
    pub id: String,
    pub grid_x: i64,
    pub grid_z: i64,
    pub rotation: i64,
    pub footprint_w: i64,
    pub footprint_d: i64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UpgradeBuildingInput {
    pub id: String,
    pub cost_energy: i64,
    pub cost_coins: i64,
    pub max_level: i64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CompleteChapterInput {
    pub chapter: i64,
    pub reward_energy: i64,
    pub reward_coins: i64,
    pub reward_xp: i64,
}
