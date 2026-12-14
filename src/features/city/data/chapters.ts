export interface ChapterQuest {
  label: string;
  checkType: 'building_count' | 'specific_building' | 'xp' | 'metric';
  targetValue: number;
  targetKey?: string;
}

export interface ChapterDefinition {
  chapter: number;
  title: string;
  subtitle: string;
  rewardEnergy: number;
  rewardCoins: number;
  rewardXp: number;
  quests: ChapterQuest[];
}

export const CHAPTERS: ChapterDefinition[] = [
  {
    chapter: 1,
    title: 'The Beginning',
    subtitle: 'Khởi dựng khu phố nhỏ yên bình đầu tiên',
    rewardEnergy: 25,
    rewardCoins: 120,
    rewardXp: 40,
    quests: [
      { label: 'Xây ít nhất 1 Nhà gỗ Machiya', checkType: 'specific_building', targetKey: 'machiya_house', targetValue: 1 },
      { label: 'Xây ít nhất 2 đoạn Đường phố', checkType: 'specific_building', targetKey: 'road_tile', targetValue: 2 },
      { label: 'Có ít nhất 4 công trình trên bản đồ', checkType: 'building_count', targetValue: 4 },
    ],
  },
  {
    chapter: 2,
    title: 'Growing Village',
    subtitle: 'Phát triển tiện ích sinh hoạt và cửa hàng địa phương',
    rewardEnergy: 35,
    rewardCoins: 180,
    rewardXp: 60,
    quests: [
      { label: 'Xây 1 Cửa hàng Konbini hoặc Quán Matcha', checkType: 'specific_building', targetKey: 'konbini|matcha_cafe', targetValue: 1 },
      { label: 'Đạt Điện lực ≥ 10', checkType: 'metric', targetKey: 'power', targetValue: 10 },
      { label: 'Đạt Nước sạch ≥ 10', checkType: 'metric', targetKey: 'water', targetValue: 10 },
    ],
  },
  {
    chapter: 3,
    title: 'Education District',
    subtitle: 'Hình thành khu học xá và tri thức',
    rewardEnergy: 45,
    rewardCoins: 240,
    rewardXp: 80,
    quests: [
      { label: 'Xây Trường học Kogane', checkType: 'specific_building', targetKey: 'academy_school', targetValue: 1 },
      { label: 'Xây Thư viện Yên Tĩnh', checkType: 'specific_building', targetKey: 'kakeibo_library', targetValue: 1 },
      { label: 'Đạt chỉ số Giáo dục ≥ 30', checkType: 'metric', targetKey: 'education', targetValue: 30 },
    ],
  },
  {
    chapter: 4,
    title: 'Healthy City',
    subtitle: 'Nâng cao y tế và an toàn cộng đồng',
    rewardEnergy: 55,
    rewardCoins: 300,
    rewardXp: 100,
    quests: [
      { label: 'Xây Bệnh viện Kogane', checkType: 'specific_building', targetKey: 'kawaii_clinic', targetValue: 1 },
      { label: 'Xây Trạm cứu hỏa hoặc Đồn Koban', checkType: 'specific_building', targetKey: 'fire_station|koban_police', targetValue: 1 },
      { label: 'Đạt chỉ số Y tế ≥ 30', checkType: 'metric', targetKey: 'health', targetValue: 30 },
    ],
  },
  {
    chapter: 5,
    title: 'Urban Development',
    subtitle: 'Mở rộng hạ tầng giao thông và khu đô thị mới',
    rewardEnergy: 70,
    rewardCoins: 380,
    rewardXp: 130,
    quests: [
      { label: 'Xây Nhà ga Tàu điện', checkType: 'specific_building', targetKey: 'metro_station', targetValue: 1 },
      { label: 'Xây Chung cư Pastel', checkType: 'specific_building', targetKey: 'mansion_apartment', targetValue: 1 },
      { label: 'Đạt Dân số ≥ 55', checkType: 'metric', targetKey: 'population', targetValue: 55 },
    ],
  },
  {
    chapter: 6,
    title: 'Green City',
    subtitle: 'Phủ xanh đô thị bằng công viên và năng lượng sạch',
    rewardEnergy: 85,
    rewardCoins: 450,
    rewardXp: 160,
    quests: [
      { label: 'Xây Công viên Rừng trúc', checkType: 'specific_building', targetKey: 'bamboo_park', targetValue: 1 },
      { label: 'Xây Tuabin điện gió', checkType: 'specific_building', targetKey: 'wind_turbine', targetValue: 1 },
      { label: 'Đạt Môi trường ≥ 45', checkType: 'metric', targetKey: 'environment', targetValue: 45 },
    ],
  },
  {
    chapter: 7,
    title: 'Cultural City',
    subtitle: 'Kiến tạo bản sắc nghệ thuật và lễ hội Nhật Bản',
    rewardEnergy: 100,
    rewardCoins: 550,
    rewardXp: 200,
    quests: [
      { label: 'Xây Quảng trường Lễ hội hoặc Bảo tàng', checkType: 'specific_building', targetKey: 'festival_plaza|history_museum', targetValue: 1 },
      { label: 'Xây Cổng Torii & Đền cổ', checkType: 'specific_building', targetKey: 'torii_shrine', targetValue: 1 },
      { label: 'Đạt Hạnh phúc ≥ 120', checkType: 'metric', targetKey: 'happiness', targetValue: 120 },
    ],
  },
  {
    chapter: 8,
    title: 'Kogane Metropolis',
    subtitle: 'Hoàn thiện đại đô thị Kogane thịnh vượng',
    rewardEnergy: 150,
    rewardCoins: 1000,
    rewardXp: 350,
    quests: [
      { label: 'Xây Tòa Thị Chính', checkType: 'specific_building', targetKey: 'city_hall', targetValue: 1 },
      { label: 'Xây Đại học Kogane', checkType: 'specific_building', targetKey: 'kogane_university', targetValue: 1 },
      { label: 'Xây Tháp Kogane Landmark', checkType: 'specific_building', targetKey: 'kogane_tower', targetValue: 1 },
    ],
  },
];
