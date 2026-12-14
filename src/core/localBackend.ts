import type {
  ActivePomodoro,
  AppSettings,
  Assignment,
  AssignmentInput,
  CalendarEvent,
  CalendarEventInput,
  Category,
  CityState,
  CompletePomodoroInput,
  CompletePomodoroResult,
  PomodoroSessionRecord,
  SavingsGoal,
  SavingsGoalInput,
  Transaction,
  TransactionInput,
} from './types';

const STORAGE_KEY = 'kakeibo_local_db_v1';

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'system',
  language: 'vi',
  initialBalance: 0,
  focusMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  deepFocusMinutes: 50,
  rewardEnergyPerMin: 1,
  rewardCoinsPerMin: 4,
  rewardXpPerMin: 1,
  autoSwitchPomodoro: false,
  lockCityDuringFocus: true,
  notificationsEnabled: true,
  graphicsQuality: 'medium',
  fpsLimit: 60,
  ambientEffectsEnabled: true,
  ambientSoundEnabled: false,
  timeOfDay: 'auto',
};

const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat_food', name: 'Ăn uống', kind: 'expense', color: '#E57373', isDefault: true },
  { id: 'cat_transport', name: 'Đi lại', kind: 'expense', color: '#F0A07C', isDefault: true },
  { id: 'cat_study', name: 'Học tập', kind: 'expense', color: '#6495ED', isDefault: true },
  { id: 'cat_shopping', name: 'Mua sắm', kind: 'expense', color: '#BA87D6', isDefault: true },
  { id: 'cat_living', name: 'Sinh hoạt', kind: 'expense', color: '#D4AF72', isDefault: true },
  { id: 'cat_entertainment', name: 'Giải trí', kind: 'expense', color: '#4DB6AC', isDefault: true },
  { id: 'cat_income_salary', name: 'Thu nhập', kind: 'income', color: '#43B581', isDefault: true },
  { id: 'cat_income_bonus', name: 'Thưởng / Khác', kind: 'income', color: '#66BB6A', isDefault: true },
];

interface LocalDb {
  settings: AppSettings;
  categories: Category[];
  transactions: Transaction[];
  savingsGoals: SavingsGoal[];
  events: CalendarEvent[];
  assignments: Assignment[];
  activePomodoro: ActivePomodoro | null;
  pomodoroSessions: PomodoroSessionRecord[];
  cityState: CityState;
}

function createInitialDb(): LocalDb {
  return {
    settings: { ...DEFAULT_SETTINGS },
    categories: DEFAULT_CATEGORIES,
    transactions: [],
    savingsGoals: [],
    events: [],
    assignments: [],
    activePomodoro: null,
    pomodoroSessions: [],
    cityState: {
      energy: 40,
      coins: 200,
      xp: 0,
      currentChapter: 1,
      completedChapters: [],
      buildings: [
        {
          id: 'starter_sakura',
          buildingType: 'sakura_tree',
          gridX: 7,
          gridZ: 7,
          rotation: 0,
          level: 1,
          createdAt: new Date().toISOString(),
        },
      ],
    },
  };
}

function readDb(): LocalDb {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const fresh = createInitialDb();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
      return fresh;
    }
    return JSON.parse(raw) as LocalDb;
  } catch {
    return createInitialDb();
  }
}

function writeDb(db: LocalDb): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

function uid(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function computeAvailable(db: LocalDb): number {
  let income = 0;
  let expense = 0;
  for (const t of db.transactions) {
    if (t.kind === 'income') income += t.amount;
    else expense += t.amount;
  }
  const savings = db.savingsGoals.reduce((acc, g) => acc + g.savedAmount, 0);
  return db.settings.initialBalance + income - expense - savings;
}

export const localBackend = {
  listCategories: async (): Promise<Category[]> => readDb().categories,
  listTransactions: async (): Promise<Transaction[]> =>
    [...readDb().transactions].sort((a, b) => b.date.localeCompare(a.date)),

  createTransaction: async (input: TransactionInput): Promise<Transaction> => {
    if (input.amount <= 0) throw new Error('Số tiền phải lớn hơn 0');
    const db = readDb();
    const item: Transaction = { ...input, id: uid(), createdAt: new Date().toISOString() };
    db.transactions.unshift(item);
    writeDb(db);
    return item;
  },

  updateTransaction: async (id: string, input: TransactionInput): Promise<Transaction> => {
    if (input.amount <= 0) throw new Error('Số tiền phải lớn hơn 0');
    const db = readDb();
    const idx = db.transactions.findIndex((t) => t.id === id);
    if (idx === -1) throw new Error('Không tìm thấy giao dịch');
    db.transactions[idx] = { ...db.transactions[idx], ...input };
    writeDb(db);
    return db.transactions[idx];
  },

  deleteTransaction: async (id: string): Promise<void> => {
    const db = readDb();
    db.transactions = db.transactions.filter((t) => t.id !== id);
    writeDb(db);
  },

  listSavingsGoals: async (): Promise<SavingsGoal[]> => readDb().savingsGoals,

  createSavingsGoal: async (input: SavingsGoalInput): Promise<SavingsGoal> => {
    if (input.targetAmount <= 0) throw new Error('Số tiền mục tiêu phải lớn hơn 0');
    const db = readDb();
    const goal: SavingsGoal = {
      id: uid(),
      name: input.name,
      targetAmount: input.targetAmount,
      savedAmount: 0,
      targetDate: input.targetDate,
      status: 'active',
      createdAt: new Date().toISOString(),
    };
    db.savingsGoals.unshift(goal);
    writeDb(db);
    return goal;
  },

  updateSavingsGoal: async (id: string, input: SavingsGoalInput): Promise<SavingsGoal> => {
    const db = readDb();
    const g = db.savingsGoals.find((x) => x.id === id);
    if (!g) throw new Error('Không tìm thấy mục tiêu');
    g.name = input.name;
    g.targetAmount = input.targetAmount;
    g.targetDate = input.targetDate;
    writeDb(db);
    return g;
  },

  deleteSavingsGoal: async (id: string): Promise<void> => {
    const db = readDb();
    db.savingsGoals = db.savingsGoals.filter((x) => x.id !== id);
    writeDb(db);
  },

  depositSavings: async (id: string, amount: number): Promise<SavingsGoal> => {
    if (amount <= 0) throw new Error('Số tiền nạp phải lớn hơn 0');
    const db = readDb();
    if (amount > computeAvailable(db)) {
      throw new Error('Tiền khả dụng không đủ để nạp vào mục tiêu này');
    }
    const g = db.savingsGoals.find((x) => x.id === id);
    if (!g) throw new Error('Không tìm thấy mục tiêu');
    g.savedAmount += amount;
    writeDb(db);
    return g;
  },

  withdrawSavings: async (id: string, amount: number): Promise<SavingsGoal> => {
    if (amount <= 0) throw new Error('Số tiền rút phải lớn hơn 0');
    const db = readDb();
    const g = db.savingsGoals.find((x) => x.id === id);
    if (!g) throw new Error('Không tìm thấy mục tiêu');
    if (amount > g.savedAmount) throw new Error('Số tiền rút vượt quá số đã tích lũy');
    g.savedAmount -= amount;
    writeDb(db);
    return g;
  },

  completeSavingsGoal: async (id: string): Promise<SavingsGoal> => {
    const db = readDb();
    const g = db.savingsGoals.find((x) => x.id === id);
    if (!g) throw new Error('Không tìm thấy mục tiêu');
    g.status = 'completed';
    writeDb(db);
    return g;
  },

  listEvents: async (): Promise<CalendarEvent[]> => readDb().events,

  createEvent: async (input: CalendarEventInput): Promise<CalendarEvent> => {
    const db = readDb();
    const ev: CalendarEvent = { ...input, id: uid() };
    db.events.push(ev);
    writeDb(db);
    return ev;
  },

  updateEvent: async (id: string, input: CalendarEventInput): Promise<CalendarEvent> => {
    const db = readDb();
    const idx = db.events.findIndex((e) => e.id === id);
    if (idx === -1) throw new Error('Không tìm thấy sự kiện');
    db.events[idx] = { ...input, id };
    writeDb(db);
    return db.events[idx];
  },

  deleteEvent: async (id: string): Promise<void> => {
    const db = readDb();
    db.events = db.events.filter((e) => e.id !== id);
    writeDb(db);
  },

  listAssignments: async (): Promise<Assignment[]> => readDb().assignments,

  createAssignment: async (input: AssignmentInput): Promise<Assignment> => {
    const db = readDb();
    const item: Assignment = {
      ...input,
      id: uid(),
      focusedMinutes: 0,
      createdAt: new Date().toISOString(),
    };
    db.assignments.push(item);
    writeDb(db);
    return item;
  },

  updateAssignment: async (id: string, input: AssignmentInput): Promise<Assignment> => {
    const db = readDb();
    const idx = db.assignments.findIndex((a) => a.id === id);
    if (idx === -1) throw new Error('Không tìm thấy bài tập');
    db.assignments[idx] = { ...db.assignments[idx], ...input };
    writeDb(db);
    return db.assignments[idx];
  },

  deleteAssignment: async (id: string): Promise<void> => {
    const db = readDb();
    db.assignments = db.assignments.filter((a) => a.id !== id);
    writeDb(db);
  },

  getActivePomodoro: async (): Promise<ActivePomodoro | null> => readDb().activePomodoro,

  saveActivePomodoro: async (active: ActivePomodoro): Promise<void> => {
    const db = readDb();
    db.activePomodoro = active;
    writeDb(db);
  },

  clearActivePomodoro: async (): Promise<void> => {
    const db = readDb();
    db.activePomodoro = null;
    writeDb(db);
  },

  listPomodoroSessions: async (): Promise<PomodoroSessionRecord[]> => readDb().pomodoroSessions,

  completePomodoroSession: async (input: CompletePomodoroInput): Promise<CompletePomodoroResult> => {
    const db = readDb();
    const exists = db.pomodoroSessions.some((s) => s.id === input.sessionId);
    if (exists) {
      db.activePomodoro = null;
      writeDb(db);
      return { rewarded: false, energyEarned: 0, coinsEarned: 0, xpEarned: 0, cityState: db.cityState };
    }
    const isFocus = input.mode === 'focus' || input.mode === 'deep_focus' || input.mode === 'custom';
    const energyEarned = isFocus ? input.durationMinutes * db.settings.rewardEnergyPerMin : 0;
    const coinsEarned = isFocus ? input.durationMinutes * db.settings.rewardCoinsPerMin : 0;
    const xpEarned = isFocus ? input.durationMinutes * db.settings.rewardXpPerMin : 0;

    db.pomodoroSessions.unshift({
      id: input.sessionId,
      mode: input.mode,
      durationMinutes: input.durationMinutes,
      completedAt: new Date().toISOString(),
      linkedAssignmentId: input.linkedAssignmentId,
      energyEarned,
      coinsEarned,
      xpEarned,
    });
    if (isFocus && input.durationMinutes > 0) {
      db.cityState.energy += energyEarned;
      db.cityState.coins += coinsEarned;
      db.cityState.xp += xpEarned;
      if (input.linkedAssignmentId) {
        const a = db.assignments.find((x) => x.id === input.linkedAssignmentId);
        if (a) a.focusedMinutes += input.durationMinutes;
      }
    }
    db.activePomodoro = null;
    writeDb(db);
    return { rewarded: isFocus && input.durationMinutes > 0, energyEarned, coinsEarned, xpEarned, cityState: db.cityState };
  },

  getCityState: async (): Promise<CityState> => readDb().cityState,

  placeBuilding: async (input: {
    buildingType: string;
    gridX: number;
    gridZ: number;
    rotation: number;
    costEnergy: number;
    costCoins: number;
    footprintW: number;
    footprintD: number;
  }): Promise<CityState> => {
    const db = readDb();
    if (
      input.gridX < 0 ||
      input.gridZ < 0 ||
      input.gridX + input.footprintW > 16 ||
      input.gridZ + input.footprintD > 16
    ) {
      throw new Error('Vị trí vượt quá giới hạn bản đồ thành phố');
    }
    const occupied = db.cityState.buildings.some(
      (b) =>
        b.gridX >= input.gridX &&
        b.gridX < input.gridX + input.footprintW &&
        b.gridZ >= input.gridZ &&
        b.gridZ < input.gridZ + input.footprintD,
    );
    if (occupied) throw new Error('Ô đất này đã có công trình khác');
    if (db.cityState.energy < input.costEnergy || db.cityState.coins < input.costCoins) {
      throw new Error('Không đủ Focus Energy hoặc Kogane Coins');
    }
    db.cityState.energy -= input.costEnergy;
    db.cityState.coins -= input.costCoins;
    db.cityState.xp += 10;
    db.cityState.buildings.push({
      id: uid(),
      buildingType: input.buildingType,
      gridX: input.gridX,
      gridZ: input.gridZ,
      rotation: input.rotation,
      level: 1,
      createdAt: new Date().toISOString(),
    });
    writeDb(db);
    return db.cityState;
  },

  moveBuilding: async (input: {
    id: string;
    gridX: number;
    gridZ: number;
    rotation: number;
    footprintW: number;
    footprintD: number;
  }): Promise<CityState> => {
    const db = readDb();
    const occupied = db.cityState.buildings.some(
      (b) =>
        b.id !== input.id &&
        b.gridX >= input.gridX &&
        b.gridX < input.gridX + input.footprintW &&
        b.gridZ >= input.gridZ &&
        b.gridZ < input.gridZ + input.footprintD,
    );
    if (occupied) throw new Error('Ô đất này đã có công trình khác');
    const b = db.cityState.buildings.find((x) => x.id === input.id);
    if (!b) throw new Error('Không tìm thấy công trình');
    b.gridX = input.gridX;
    b.gridZ = input.gridZ;
    b.rotation = input.rotation;
    writeDb(db);
    return db.cityState;
  },

  upgradeBuilding: async (input: {
    id: string;
    costEnergy: number;
    costCoins: number;
    maxLevel: number;
  }): Promise<CityState> => {
    const db = readDb();
    const b = db.cityState.buildings.find((x) => x.id === input.id);
    if (!b) throw new Error('Không tìm thấy công trình');
    if (b.level >= input.maxLevel) throw new Error('Công trình đã đạt cấp tối đa');
    if (db.cityState.energy < input.costEnergy || db.cityState.coins < input.costCoins) {
      throw new Error('Không đủ tài nguyên để nâng cấp');
    }
    db.cityState.energy -= input.costEnergy;
    db.cityState.coins -= input.costCoins;
    db.cityState.xp += 15;
    b.level += 1;
    writeDb(db);
    return db.cityState;
  },

  removeBuilding: async (id: string): Promise<CityState> => {
    const db = readDb();
    db.cityState.buildings = db.cityState.buildings.filter((b) => b.id !== id);
    writeDb(db);
    return db.cityState;
  },

  completeChapter: async (input: {
    chapter: number;
    rewardEnergy: number;
    rewardCoins: number;
    rewardXp: number;
  }): Promise<CityState> => {
    const db = readDb();
    if (!db.cityState.completedChapters.includes(input.chapter)) {
      db.cityState.completedChapters.push(input.chapter);
      db.cityState.energy += input.rewardEnergy;
      db.cityState.coins += input.rewardCoins;
      db.cityState.xp += input.rewardXp;
      db.cityState.currentChapter = Math.max(db.cityState.currentChapter, Math.min(8, input.chapter + 1));
      writeDb(db);
    }
    return db.cityState;
  },

  getSettings: async (): Promise<AppSettings> => readDb().settings,

  updateSettings: async (settings: AppSettings): Promise<AppSettings> => {
    const db = readDb();
    db.settings = settings;
    writeDb(db);
    return settings;
  },
};
