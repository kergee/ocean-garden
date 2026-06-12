// 海洋物种数据集 —— 珊瑚 / 海藻 / 海葵，按其原产海域落在真实海洋坐标上。
// category: 珊瑚 / 海洋(海藻、海绵) / 花卉(海葵、海百合等)
// depth: [最浅, 最深] 水深 (米)
// color: 主色 (hex)
// regions: 原产海域

export const MARINE_REGIONS = ["欧洲", "非洲", "大西洋", "北美洲", "南美洲", "亚洲", "澳洲", "澳洲II"];

// 各海域经纬度包围盒 [latMin, latMax, lonMin, lonMax]，在其中的海洋上撒点
// (澳洲II 经度跨越 180°，采样时 lon>180 自动减 360)
export const OCEAN_REGION_BOX = {
  "欧洲": [34, 66, -22, 36],
  "非洲": [-38, 32, -24, 56],
  "大西洋": [-50, 56, -56, -8],
  "北美洲": [8, 56, -138, -56],
  "南美洲": [-54, 12, -100, -32],
  "亚洲": [-12, 42, 96, 150],
  "澳洲": [-46, -6, 108, 168],
  "澳洲II": [-26, 28, 150, 200],
};

export const MARINE_SPECIES = [
  // —— 珊瑚 ——
  { name: "鹿角珊瑚", latin: "Acropora cervicornis", category: "珊瑚", depth: [1, 30], color: "#ffb86c", regions: ["大西洋", "北美洲", "澳洲"], desc: "鹿角状分枝造礁珊瑚，生长迅速，是珊瑚礁的骨架建造者。" },
  { name: "桌面珊瑚", latin: "Acropora hyacinthus", category: "珊瑚", depth: [3, 25], color: "#6cf0d0", regions: ["亚洲", "澳洲", "澳洲II"], desc: "扁平如桌面的造礁珊瑚，层层叠展，为鱼群遮荫。" },
  { name: "脑纹珊瑚", latin: "Diploria labyrinthiformis", category: "珊瑚", depth: [2, 40], color: "#c8d86c", regions: ["大西洋", "北美洲"], desc: "表面沟回似大脑，坚硬耐久，可活数百年。" },
  { name: "紫绒柳珊瑚", latin: "Briareum violacea", category: "珊瑚", depth: [5, 35], color: "#b06cff", regions: ["亚洲", "非洲", "澳洲"], desc: "紫色绒毯状软珊瑚，水螅体如细绒铺满礁石。" },
  { name: "笙珊瑚", latin: "Tubipora musica", category: "珊瑚", depth: [2, 20], color: "#ff5a6e", regions: ["亚洲", "澳洲", "澳洲II"], desc: "红色管风琴状骨骼，绿色水螅体探出，色彩对比强烈。" },
  { name: "肉芝软珊瑚", latin: "Sarcophyton glaucum", category: "珊瑚", depth: [3, 30], color: "#f0c8a0", regions: ["亚洲", "非洲"], desc: "蘑菇状柔软珊瑚，随波摇曳，无坚硬骨架。" },
  { name: "海扇", latin: "Gorgonia ventalina", category: "珊瑚", depth: [4, 45], color: "#ff6ca0", regions: ["大西洋", "非洲", "南美洲"], desc: "扇形柳珊瑚，垂直水流而立，滤食浮游生物。" },
  { name: "气泡珊瑚", latin: "Plerogyra sinuosa", category: "珊瑚", depth: [3, 35], color: "#cdeaff", regions: ["亚洲", "澳洲"], desc: "白天鼓起珍珠似的气泡状水螅，夜里伸出触手捕食。" },
  { name: "火珊瑚", latin: "Millepora alcicornis", category: "珊瑚", depth: [1, 30], color: "#ffa030", regions: ["大西洋", "非洲"], desc: "金黄分枝水螅体，触之蜇人，故名火珊瑚。" },
  { name: "蓝珊瑚", latin: "Heliopora coerulea", category: "珊瑚", depth: [2, 25], color: "#5a9bff", regions: ["亚洲", "澳洲II"], desc: "罕见的蓝色骨骼造礁珊瑚，古老的活化石。" },
  { name: "鹿角杯形珊瑚", latin: "Pocillopora damicornis", category: "珊瑚", depth: [1, 40], color: "#ff6c8a", regions: ["亚洲", "澳洲", "南美洲"], desc: "细密分枝缀以疣突，珊瑚礁先锋拓荒者。" },

  // —— 海洋（海藻 / 海绵）——
  { name: "巨藻", latin: "Macrocystis pyrifera", category: "海洋", depth: [5, 40], color: "#6b8a2a", regions: ["南美洲", "北美洲", "澳洲"], desc: "地球上生长最快的生物之一，撑起海底森林。" },
  { name: "海带", latin: "Laminaria japonica", category: "海洋", depth: [2, 30], color: "#5b7a2c", regions: ["亚洲", "欧洲"], desc: "褐藻叶片宽长，随浪起伏，冷水海域的密林。" },
  { name: "大叶藻", latin: "Zostera marina", category: "海洋", depth: [0, 12], color: "#6db84a", regions: ["欧洲", "北美洲", "亚洲"], desc: "真正的海洋开花植物，海草床是育幼的摇篮。" },
  { name: "马尾藻", latin: "Sargassum natans", category: "海洋", depth: [0, 20], color: "#9a8a2a", regions: ["大西洋", "北美洲"], desc: "漂浮成片的金褐藻团，自成一片流动的海上草原。" },
  { name: "石莼", latin: "Ulva lactuca", category: "海洋", depth: [0, 10], color: "#7ec24f", regions: ["欧洲", "亚洲", "大西洋"], desc: "翠绿薄如纸的海莴苣，潮间带常见绿藻。" },
  { name: "红皮藻", latin: "Chondrus crispus", category: "海洋", depth: [1, 18], color: "#b03a5a", regions: ["欧洲", "大西洋"], desc: "暗红的爱尔兰苔，富含胶质，潮下带岩石上成簇。" },
  { name: "桶状海绵", latin: "Xestospongia muta", category: "海洋", depth: [10, 70], color: "#d8744a", regions: ["大西洋", "北美洲"], desc: "巨大的桶形海绵，可活上千年，礁区的活水塔。" },
  { name: "鹿角菜", latin: "Codium fragile", category: "海洋", depth: [2, 25], color: "#3a6b3a", regions: ["亚洲", "澳洲"], desc: "深绿绒质分枝绿藻，触感如鹿茸。" },

  // —— 花卉（海葵 / 海百合 / 管虫 / 海鳃）——
  { name: "宝石海葵", latin: "Entacmaea quadricolor", category: "花卉", depth: [1, 25], color: "#ff7eb6", regions: ["亚洲", "澳洲", "澳洲II"], desc: "触手尖端鼓成气泡，是小丑鱼的家。" },
  { name: "红海葵", latin: "Actinia equina", category: "花卉", depth: [0, 15], color: "#e0303a", regions: ["欧洲", "大西洋", "非洲"], desc: "退潮时收成红珠的草莓海葵，潮间带的小火球。" },
  { name: "海百合", latin: "Crinoid lamprometra", category: "花卉", depth: [5, 60], color: "#f4c542", regions: ["亚洲", "澳洲"], desc: "羽状腕足如绽放的金菊，棘皮动物中的活化石。" },
  { name: "羽毛管虫", latin: "Sabellastarte spectabilis", category: "花卉", depth: [2, 30], color: "#ff5a3a", regions: ["亚洲", "澳洲", "非洲"], desc: "从栖管探出彩色羽冠滤食，受惊即缩回。" },
  { name: "海鸡冠", latin: "Alcyonium digitatum", category: "花卉", depth: [3, 50], color: "#ff9ec4", regions: ["欧洲", "大西洋"], desc: "指状软珊瑚，俗称死人手指，冷水礁壁的粉色绒指。" },
  { name: "海鳃", latin: "Pennatula phosphorea", category: "花卉", depth: [10, 90], color: "#e23a64", regions: ["大西洋", "欧洲"], desc: "羽毛笔状群体动物，插立软泥海床，受扰会发蓝光。" },
  { name: "太阳花海葵", latin: "Heteractis magnifica", category: "花卉", depth: [1, 20], color: "#9b7bff", regions: ["亚洲", "非洲", "澳洲II"], desc: "巨大紫蓝触手如盛开的花盘，与小丑鱼共生。" },
  { name: "雏菊海葵", latin: "Anthopleura elegantissima", category: "花卉", depth: [0, 12], color: "#eef0e6", regions: ["北美洲", "南美洲"], desc: "成片克隆铺满岩面，洁白触手如海中雏菊。" },
];

// 各分类的标志色（用于分类按钮等）
export const CATEGORY_COLOR = {
  "珊瑚": "#ff7e8a",
  "海洋": "#5fc24f",
  "花卉": "#b56ad8",
};
