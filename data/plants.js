// 植物物种数据集 —— 每株植物按其原产地区，落在真实大陆坐标上。
// type: 乔木 / 灌木 / 花卉 / 藤本 / 草本
// climate: 热带 / 亚热带 / 温带 / 寒带 / 高山 / 干旱
// alt: [最低海拔, 最高海拔] 米
// color: 冠层 / 花朵主色 (hex)
// regions: 原产大陆（用于落点与筛选）

export const REGIONS = ["亚洲", "欧洲", "非洲", "北美", "南美", "澳洲"];

// 各大陆经纬度包围盒 [latMin, latMax, lonMin, lonMax]，用于在陆地上撒点
export const REGION_BOX = {
  "亚洲": [6, 68, 60, 146],
  "欧洲": [36, 70, -10, 46],
  "非洲": [-34, 36, -17, 51],
  "北美": [12, 70, -165, -54],
  "南美": [-54, 11, -81, -35],
  "澳洲": [-44, -10, 113, 179],
};

export const PLANT_SPECIES = [
  // —— 亚洲 ——
  { name: "桂花", latin: "Osmanthus fragrans", type: "灌木", climate: "亚热带", alt: [0, 1500], color: "#f4d05a", regions: ["亚洲"], desc: "木樨科常绿灌木，秋日金粟满枝，香气清远，中国十大名花之一。" },
  { name: "梅花", latin: "Prunus mume", type: "乔木", climate: "温带", alt: [0, 2000], color: "#ff9ec4", regions: ["亚洲"], desc: "蔷薇科落叶小乔木，凌寒独放，淡粉花瓣傲立霜雪。" },
  { name: "牡丹", latin: "Paeonia suffruticosa", type: "灌木", climate: "温带", alt: [100, 2400], color: "#e85aa0", regions: ["亚洲"], desc: "芍药科落叶灌木，花大色艳，雍容华贵，素有花中之王。" },
  { name: "荷花", latin: "Nelumbo nucifera", type: "草本", climate: "亚热带", alt: [0, 800], color: "#ffb6d5", regions: ["亚洲"], desc: "莲科水生草本，出淤泥而不染，碧叶擎雨，清香远溢。" },
  { name: "银杏", latin: "Ginkgo biloba", type: "乔木", climate: "温带", alt: [0, 1800], color: "#e8c34a", regions: ["亚洲"], desc: "银杏科孑遗乔木，扇形叶秋日尽染金黄，被誉为活化石。" },
  { name: "杜鹃", latin: "Rhododendron simsii", type: "灌木", climate: "高山", alt: [500, 3500], color: "#ff5a6e", regions: ["亚洲"], desc: "杜鹃花科灌木，漫山遍野如火如荼，高山映山红。" },
  { name: "竹", latin: "Phyllostachys edulis", type: "草本", climate: "亚热带", alt: [0, 1600], color: "#6db84a", regions: ["亚洲"], desc: "禾本科木质化草本，虚心有节，四季常青，君子之姿。" },
  { name: "茉莉", latin: "Jasminum sambac", type: "灌木", climate: "热带", alt: [0, 1200], color: "#f4f4e6", regions: ["亚洲"], desc: "木樨科常绿灌木，洁白小花，香气馥郁，夏夜清芬。" },
  { name: "樱花", latin: "Prunus serrulata", type: "乔木", climate: "温带", alt: [0, 1500], color: "#ffc6dd", regions: ["亚洲"], desc: "蔷薇科落叶乔木，春日繁花如云，灿烂而短暂。" },
  { name: "雪莲", latin: "Saussurea involucrata", type: "草本", climate: "高山", alt: [3000, 5000], color: "#e6eef4", regions: ["亚洲"], desc: "菊科高山草本，生于雪线附近岩缝，绒苞抱寒，珍稀药材。" },

  // —— 欧洲 ——
  { name: "薰衣草", latin: "Lavandula angustifolia", type: "灌木", climate: "温带", alt: [0, 1800], color: "#9b7bff", regions: ["欧洲"], desc: "唇形科常绿小灌木，普罗旺斯紫色花海，宁神安眠。" },
  { name: "向日葵", latin: "Helianthus annuus", type: "草本", climate: "温带", alt: [0, 1500], color: "#f4c542", regions: ["欧洲", "北美"], desc: "菊科一年生草本，金盘朝阳而转，热烈而忠诚。" },
  { name: "郁金香", latin: "Tulipa gesneriana", type: "草本", climate: "温带", alt: [0, 2000], color: "#e0503a", regions: ["欧洲"], desc: "百合科球根草本，杯状花亭亭玉立，荷兰国花。" },
  { name: "矢车菊", latin: "Centaurea cyanus", type: "草本", climate: "温带", alt: [0, 1800], color: "#5a9bd8", regions: ["欧洲"], desc: "菊科一年生草本，麦田蓝星点点，德国国花。" },
  { name: "玫瑰", latin: "Rosa gallica", type: "灌木", climate: "温带", alt: [0, 2000], color: "#e23a64", regions: ["欧洲"], desc: "蔷薇科落叶灌木，重瓣浓香，爱与美的千年象征。" },
  { name: "雪绒花", latin: "Leontopodium alpinum", type: "草本", climate: "高山", alt: [1800, 3400], color: "#eef0e8", regions: ["欧洲"], desc: "菊科高山草本，星形白绒紧贴岩壁，阿尔卑斯之魂。" },
  { name: "欧洲冬青", latin: "Ilex aquifolium", type: "乔木", climate: "温带", alt: [0, 1500], color: "#2f7a3a", regions: ["欧洲"], desc: "冬青科常绿乔木，叶缘带刺，红果点点，圣诞常青。" },

  // —— 非洲 ——
  { name: "金合欢", latin: "Acacia karroo", type: "乔木", climate: "干旱", alt: [0, 2000], color: "#d9b94a", regions: ["非洲"], desc: "豆科伞形乔木，金黄绒球缀枝，草原日落的剪影。" },
  { name: "猴面包树", latin: "Adansonia digitata", type: "乔木", climate: "干旱", alt: [0, 1500], color: "#9a7b4a", regions: ["非洲"], desc: "锦葵科巨型乔木，膨大树干贮水千年，倒栽的生命之树。" },
  { name: "帝王花", latin: "Protea cynaroides", type: "灌木", climate: "干旱", alt: [0, 1500], color: "#ff7e8a", regions: ["非洲"], desc: "山龙眼科常绿灌木，硕大花序如冠，南非国花。" },
  { name: "天堂鸟", latin: "Strelitzia reginae", type: "草本", climate: "亚热带", alt: [0, 1000], color: "#ff8c42", regions: ["非洲"], desc: "旅人蕉科多年生草本，橙蓝花序似仙鹤展翅。" },
  { name: "芦荟", latin: "Aloe ferox", type: "草本", climate: "干旱", alt: [0, 1400], color: "#e0613a", regions: ["非洲"], desc: "阿福花科肉质草本，剑叶莲座，红橙花穗挺立旱地。" },
  { name: "非洲堇", latin: "Saintpaulia ionantha", type: "草本", climate: "热带", alt: [600, 2000], color: "#8b6ad8", regions: ["非洲"], desc: "苦苣苔科小型草本，紫蓝绒花簇生，原产东非山林。" },

  // —— 北美 ——
  { name: "巨杉", latin: "Sequoiadendron giganteum", type: "乔木", climate: "温带", alt: [1400, 2400], color: "#3a6b3a", regions: ["北美"], desc: "柏科巨型乔木，地球上体量最大的生物，矗立内华达山。" },
  { name: "加州罂粟", latin: "Eschscholzia californica", type: "草本", climate: "干旱", alt: [0, 2000], color: "#ff9a1f", regions: ["北美"], desc: "罂粟科一年生草本，橙金花毯铺满山坡，加州州花。" },
  { name: "糖枫", latin: "Acer saccharum", type: "乔木", climate: "温带", alt: [0, 1600], color: "#e0503a", regions: ["北美"], desc: "无患子科落叶乔木，秋叶赤红流金，枫糖之源。" },
  { name: "仙人掌", latin: "Carnegiea gigantea", type: "草本", climate: "干旱", alt: [200, 1400], color: "#5a8a4a", regions: ["北美"], desc: "仙人掌科巨柱状多肉，索诺兰沙漠的擎天卫士。" },
  { name: "蓝铃花", latin: "Lupinus texensis", type: "草本", climate: "温带", alt: [0, 1200], color: "#5a7bd8", regions: ["北美"], desc: "豆科一年生草本，蓝紫花穗连成春日花潮，得州州花。" },
  { name: "北美红杉", latin: "Sequoia sempervirens", type: "乔木", climate: "温带", alt: [0, 900], color: "#3f7048", regions: ["北美"], desc: "柏科常绿乔木，地球上最高的树，云雾林的巨人。" },

  // —— 南美 ——
  { name: "蓝花楹", latin: "Jacaranda mimosifolia", type: "乔木", climate: "亚热带", alt: [500, 2400], color: "#7b8cff", regions: ["南美"], desc: "紫葳科落叶乔木，紫蓝花云笼罩街巷，南美春讯。" },
  { name: "王莲", latin: "Victoria amazonica", type: "草本", climate: "热带", alt: [0, 300], color: "#f4e6c0", regions: ["南美"], desc: "睡莲科巨型水生草本，圆叶可承孩童，亚马逊奇观。" },
  { name: "凤梨花", latin: "Guzmania lingulata", type: "草本", climate: "热带", alt: [0, 1800], color: "#ff5a3a", regions: ["南美"], desc: "凤梨科附生草本，鲜红苞片久不凋，雨林林冠居民。" },
  { name: "智利钟花", latin: "Lapageria rosea", type: "藤本", climate: "温带", alt: [0, 1200], color: "#e23a5e", regions: ["南美"], desc: "菝葜科常绿藤本，蜡质红钟悬垂林间，智利国花。" },
  { name: "兰花", latin: "Cattleya labiata", type: "草本", climate: "热带", alt: [400, 1500], color: "#d86ad0", regions: ["南美"], desc: "兰科附生草本，硕大紫粉花瓣，热带雨林的珠宝。" },
  { name: "可可", latin: "Theobroma cacao", type: "乔木", climate: "热带", alt: [0, 1000], color: "#a86a3a", regions: ["南美"], desc: "锦葵科常绿乔木，花果生于老茎，巧克力的源头。" },

  // —— 澳洲 ——
  { name: "桉树", latin: "Eucalyptus globulus", type: "乔木", climate: "温带", alt: [0, 1800], color: "#6b9b6a", regions: ["澳洲"], desc: "桃金娘科常绿乔木，银蓝叶含芳香油，考拉的家园。" },
  { name: "袋鼠爪", latin: "Anigozanthos manglesii", type: "草本", climate: "干旱", alt: [0, 800], color: "#3fae6a", regions: ["澳洲"], desc: "血皮草科多年生草本，绒毛花形似兽爪，西澳之花。" },
  { name: "瓶刷子树", latin: "Callistemon citrinus", type: "灌木", climate: "亚热带", alt: [0, 1200], color: "#e0392f", regions: ["澳洲"], desc: "桃金娘科常绿灌木，红色花穗如瓶刷，引来蜜鸟无数。" },
  { name: "银桦", latin: "Grevillea robusta", type: "乔木", climate: "亚热带", alt: [0, 1400], color: "#f0a93a", regions: ["澳洲"], desc: "山龙眼科常绿乔木，橙金梳状花序，蕨叶婆娑。" },
  { name: "金合欢草", latin: "Acacia pycnantha", type: "灌木", climate: "干旱", alt: [0, 1000], color: "#f0c83a", regions: ["澳洲"], desc: "豆科常绿灌木，金黄绒球缀满枝头，澳大利亚国花。" },

  // —— 跨地区常见 ——
  { name: "铁线莲", latin: "Clematis florida", type: "藤本", climate: "温带", alt: [0, 2000], color: "#b56ad8", regions: ["亚洲", "欧洲", "北美"], desc: "毛茛科落叶藤本，大花如碟色彩丰富，攀缘花架篱笆。" },
  { name: "绣球", latin: "Hydrangea macrophylla", type: "灌木", climate: "亚热带", alt: [0, 1500], color: "#6a9bd8", regions: ["亚洲", "北美"], desc: "绣球科落叶灌木，花球随土壤酸碱变幻蓝粉。" },
  { name: "三角梅", latin: "Bougainvillea glabra", type: "藤本", climate: "热带", alt: [0, 1400], color: "#e23a8e", regions: ["南美", "亚洲"], desc: "紫茉莉科常绿藤本，艳丽苞片层叠，南国终年盛放。" },
  { name: "石楠", latin: "Calluna vulgaris", type: "灌木", climate: "寒带", alt: [0, 2700], color: "#c06ad0", regions: ["欧洲"], desc: "杜鹃花科常绿矮灌，紫粉花穗铺满荒原，苏格兰之魂。" },
  { name: "苔藓", latin: "Sphagnum palustre", type: "草本", climate: "寒带", alt: [0, 3000], color: "#7aa84a", regions: ["欧洲", "北美", "亚洲"], desc: "泥炭藓科苔类，吸水成沼，铺就极地与高山的绿毯。" },
  { name: "龙胆", latin: "Gentiana acaulis", type: "草本", climate: "高山", alt: [1500, 3500], color: "#3a5ad8", regions: ["欧洲", "亚洲"], desc: "龙胆科多年生草本，深蓝喇叭贴地绽放，高山宝石。" },
  { name: "红树", latin: "Rhizophora mangle", type: "乔木", climate: "热带", alt: [0, 50], color: "#3a7a5a", regions: ["南美", "非洲", "亚洲"], desc: "红树科常绿乔木，支柱根扎入潮间带，海岸的守护林。" },
  { name: "罂粟", latin: "Papaver rhoeas", type: "草本", climate: "温带", alt: [0, 1800], color: "#e0303a", regions: ["欧洲", "亚洲"], desc: "罂粟科一年生草本，鲜红薄瓣随风摇曳，田野的火焰。" },
];

// 类型 → 几何高矮比（乔木更高、花卉更扁），用于实例造型
export const TYPE_SHAPE = {
  "乔木": { h: 1.7, r: 0.78 },
  "灌木": { h: 1.15, r: 0.95 },
  "花卉": { h: 0.8, r: 1.05 },
  "藤本": { h: 0.95, r: 1.0 },
  "草本": { h: 0.7, r: 1.1 },
};

// 绿色草木基底调色板——大多数实例渲染为绿色枝叶，营造"绿色花园"，花色只作点缀
export const FOLIAGE_GREENS = [
  "#3f7a32", "#4f9438", "#5fa83a", "#6db84a", "#7ec24f",
  "#357a45", "#2f6b3a", "#4a8a3e", "#8fbf4a", "#6fae5a",
  "#3a8a5a", "#5b7a2c", "#2a6638", "#79b84a",
];

// 按类型决定渲染成"花色"而非绿叶的概率（乔木/草本多为绿，花卉多显色）
export const BLOOM_CHANCE = {
  "乔木": 0.16, "灌木": 0.34, "花卉": 0.64, "藤本": 0.52, "草本": 0.14,
};
