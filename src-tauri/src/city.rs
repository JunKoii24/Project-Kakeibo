use crate::db::DbState;
use crate::models::{
    CityBuilding, CityState, CompleteChapterInput, MoveBuildingInput, PlaceBuildingInput,
    UpgradeBuildingInput,
};
use rusqlite::{params, Connection};
use tauri::State;
use uuid::Uuid;

pub const GRID_SIZE: i64 = 16;

pub fn load_city_state(conn: &Connection) -> Result<CityState, String> {
    let (energy, coins, xp, current_chapter) = conn
        .query_row(
            "SELECT energy, coins, xp, current_chapter FROM city_state WHERE id = 1",
            [],
            |r| Ok((r.get(0)?, r.get(1)?, r.get(2)?, r.get(3)?)),
        )
        .map_err(|e| e.to_string())?;

    let mut ch_stmt = conn
        .prepare("SELECT chapter FROM completed_chapters ORDER BY chapter ASC")
        .map_err(|e| e.to_string())?;
    let completed_chapters = ch_stmt
        .query_map([], |r| r.get(0))
        .map_err(|e| e.to_string())?
        .collect::<Result<Vec<i64>, _>>()
        .map_err(|e| e.to_string())?;

    let mut b_stmt = conn
        .prepare("SELECT id, building_type, grid_x, grid_z, rotation, level, created_at FROM city_buildings ORDER BY created_at ASC")
        .map_err(|e| e.to_string())?;
    let buildings = b_stmt
        .query_map([], |r| {
            Ok(CityBuilding {
                id: r.get(0)?,
                building_type: r.get(1)?,
                grid_x: r.get(2)?,
                grid_z: r.get(3)?,
                rotation: r.get(4)?,
                level: r.get(5)?,
                created_at: r.get(6)?,
            })
        })
        .map_err(|e| e.to_string())?
        .collect::<Result<Vec<CityBuilding>, _>>()
        .map_err(|e| e.to_string())?;

    Ok(CityState {
        energy,
        coins,
        xp,
        current_chapter,
        completed_chapters,
        buildings,
    })
}

fn check_collision(
    conn: &Connection,
    grid_x: i64,
    grid_z: i64,
    w: i64,
    d: i64,
    ignore_id: Option<&str>,
) -> Result<(), String> {
    if grid_x < 0 || grid_z < 0 || grid_x + w > GRID_SIZE || grid_z + d > GRID_SIZE {
        return Err("Vị trí vượt quá giới hạn bản đồ thành phố".to_string());
    }
    let mut stmt = conn
        .prepare("SELECT id, grid_x, grid_z, footprint_w, footprint_d FROM city_buildings")
        .map_err(|e| e.to_string())?;
    let rows = stmt
        .query_map([], |r| {
            Ok((
                r.get::<_, String>(0)?,
                r.get::<_, i64>(1)?,
                r.get::<_, i64>(2)?,
                r.get::<_, i64>(3)?,
                r.get::<_, i64>(4)?,
            ))
        })
        .map_err(|e| e.to_string())?;

    for row in rows {
        let (bid, bx, bz, bw, bd) = row.map_err(|e| e.to_string())?;
        if let Some(ignore) = ignore_id {
            if bid == ignore {
                continue;
            }
        }
        if grid_x < bx + bw && grid_x + w > bx && grid_z < bz + bd && grid_z + d > bz {
            return Err("Ô đất này đã có công trình khác".to_string());
        }
    }
    Ok(())
}

#[tauri::command]
pub fn get_city_state(state: State<DbState>) -> Result<CityState, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    load_city_state(&conn)
}

#[tauri::command]
pub fn place_building(state: State<DbState>, input: PlaceBuildingInput) -> Result<CityState, String> {
    let mut conn = state.conn.lock().map_err(|e| e.to_string())?;
    place_building_db(&mut conn, input)
}

pub fn place_building_db(conn: &mut Connection, input: PlaceBuildingInput) -> Result<CityState, String> {
    let tx = conn.transaction().map_err(|e| e.to_string())?;
    check_collision(
        &tx,
        input.grid_x,
        input.grid_z,
        input.footprint_w.max(1),
        input.footprint_d.max(1),
        None,
    )?;

    let (energy, coins): (i64, i64) = tx
        .query_row("SELECT energy, coins FROM city_state WHERE id = 1", [], |r| {
            Ok((r.get(0)?, r.get(1)?))
        })
        .map_err(|e| e.to_string())?;

    if energy < input.cost_energy || coins < input.cost_coins {
        return Err("Không đủ Focus Energy hoặc Kogane Coins".to_string());
    }

    tx.execute(
        "UPDATE city_state SET energy = energy - ?1, coins = coins - ?2, xp = xp + 10 WHERE id = 1",
        params![input.cost_energy, input.cost_coins],
    )
    .map_err(|e| e.to_string())?;

    tx.execute(
        "INSERT INTO city_buildings (id, building_type, grid_x, grid_z, rotation, level, footprint_w, footprint_d, created_at)
         VALUES (?1, ?2, ?3, ?4, ?5, 1, ?6, ?7, ?8)",
        params![
            Uuid::new_v4().to_string(),
            input.building_type,
            input.grid_x,
            input.grid_z,
            input.rotation,
            input.footprint_w.max(1),
            input.footprint_d.max(1),
            chrono::Utc::now().to_rfc3339()
        ],
    )
    .map_err(|e| e.to_string())?;

    tx.commit().map_err(|e| e.to_string())?;
    load_city_state(conn)
}

#[tauri::command]
pub fn move_building(state: State<DbState>, input: MoveBuildingInput) -> Result<CityState, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    check_collision(
        &conn,
        input.grid_x,
        input.grid_z,
        input.footprint_w.max(1),
        input.footprint_d.max(1),
        Some(&input.id),
    )?;
    conn.execute(
        "UPDATE city_buildings SET grid_x = ?1, grid_z = ?2, rotation = ?3, footprint_w = ?4, footprint_d = ?5 WHERE id = ?6",
        params![
            input.grid_x,
            input.grid_z,
            input.rotation,
            input.footprint_w.max(1),
            input.footprint_d.max(1),
            input.id
        ],
    )
    .map_err(|e| e.to_string())?;
    load_city_state(&conn)
}

#[tauri::command]
pub fn upgrade_building(state: State<DbState>, input: UpgradeBuildingInput) -> Result<CityState, String> {
    let mut conn = state.conn.lock().map_err(|e| e.to_string())?;
    let tx = conn.transaction().map_err(|e| e.to_string())?;

    let current_level: i64 = tx
        .query_row(
            "SELECT level FROM city_buildings WHERE id = ?1",
            params![input.id],
            |r| r.get(0),
        )
        .map_err(|e| e.to_string())?;

    if current_level >= input.max_level {
        return Err("Công trình đã đạt cấp tối đa".to_string());
    }

    let (energy, coins): (i64, i64) = tx
        .query_row("SELECT energy, coins FROM city_state WHERE id = 1", [], |r| {
            Ok((r.get(0)?, r.get(1)?))
        })
        .map_err(|e| e.to_string())?;

    if energy < input.cost_energy || coins < input.cost_coins {
        return Err("Không đủ tài nguyên để nâng cấp".to_string());
    }

    tx.execute(
        "UPDATE city_state SET energy = energy - ?1, coins = coins - ?2, xp = xp + 15 WHERE id = 1",
        params![input.cost_energy, input.cost_coins],
    )
    .map_err(|e| e.to_string())?;

    tx.execute(
        "UPDATE city_buildings SET level = level + 1 WHERE id = ?1",
        params![input.id],
    )
    .map_err(|e| e.to_string())?;

    tx.commit().map_err(|e| e.to_string())?;
    load_city_state(&conn)
}

#[tauri::command]
pub fn remove_building(state: State<DbState>, id: String) -> Result<CityState, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM city_buildings WHERE id = ?1", params![id])
        .map_err(|e| e.to_string())?;
    load_city_state(&conn)
}

#[tauri::command]
pub fn complete_chapter(state: State<DbState>, input: CompleteChapterInput) -> Result<CityState, String> {
    let mut conn = state.conn.lock().map_err(|e| e.to_string())?;
    complete_chapter_db(&mut conn, input)
}

pub fn complete_chapter_db(conn: &mut Connection, input: CompleteChapterInput) -> Result<CityState, String> {
    let tx = conn.transaction().map_err(|e| e.to_string())?;
    let already_done: bool = tx
        .query_row(
            "SELECT EXISTS(SELECT 1 FROM completed_chapters WHERE chapter = ?1)",
            params![input.chapter],
            |r| r.get(0),
        )
        .map_err(|e| e.to_string())?;

    if !already_done {
        tx.execute(
            "INSERT INTO completed_chapters (chapter, completed_at) VALUES (?1, ?2)",
            params![input.chapter, chrono::Utc::now().to_rfc3339()],
        )
        .map_err(|e| e.to_string())?;

        let next_chapter = (input.chapter + 1).min(8);
        tx.execute(
            "UPDATE city_state SET energy = energy + ?1, coins = coins + ?2, xp = xp + ?3, current_chapter = MAX(current_chapter, ?4) WHERE id = 1",
            params![input.reward_energy, input.reward_coins, input.reward_xp, next_chapter],
        )
        .map_err(|e| e.to_string())?;
    }

    tx.commit().map_err(|e| e.to_string())?;
    load_city_state(conn)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::db::configure_and_migrate;

    #[test]
    fn test_city_placement_and_chapter_progression() {
        let mut conn = Connection::open_in_memory().unwrap();
        configure_and_migrate(&conn).unwrap();

        // Starter tree is at (7, 7), placing on (7, 7) must fail
        let res_collision = place_building_db(
            &mut conn,
            PlaceBuildingInput {
                building_type: "machiya_house".into(),
                grid_x: 7,
                grid_z: 7,
                rotation: 0,
                cost_energy: 10,
                cost_coins: 50,
                footprint_w: 1,
                footprint_d: 1,
            },
        );
        assert!(res_collision.is_err());

        // Valid placement at (2, 2)
        let state = place_building_db(
            &mut conn,
            PlaceBuildingInput {
                building_type: "machiya_house".into(),
                grid_x: 2,
                grid_z: 2,
                rotation: 0,
                cost_energy: 10,
                cost_coins: 50,
                footprint_w: 1,
                footprint_d: 1,
            },
        )
        .unwrap();
        assert_eq!(state.buildings.len(), 2);
        assert_eq!(state.energy, 30);
        assert_eq!(state.coins, 150);

        let after_ch1 = complete_chapter_db(
            &mut conn,
            CompleteChapterInput {
                chapter: 1,
                reward_energy: 25,
                reward_coins: 120,
                reward_xp: 50,
            },
        )
        .unwrap();
        assert_eq!(after_ch1.current_chapter, 2);
        assert!(after_ch1.completed_chapters.contains(&1));
    }
}
