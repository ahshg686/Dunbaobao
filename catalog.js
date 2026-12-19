const tools = [
  {
    "subject": "科学",
    "title": "全部实验",
    "description": "按学科、关键词或语言查找互动实验。",
    "url": "https://learn.dunbaobao.com/#labs/all",
    "stage": "初高中"
  },
  {
    "subject": "生物",
    "title": "生物实验室",
    "description": "从细胞膜、神经元到种群和食物链。",
    "url": "https://learn.dunbaobao.com/#labs/bio",
    "stage": "初高中"
  },
  {
    "subject": "数学",
    "title": "数学实验室",
    "description": "探索函数、几何、统计、比例与数轴。",
    "url": "https://learn.dunbaobao.com/#labs/math",
    "stage": "初高中"
  },
  {
    "subject": "科学",
    "title": "综合科学实验室",
    "description": "探索浮力、密度、能量、摩擦与扩散。",
    "url": "https://learn.dunbaobao.com/#labs/science",
    "stage": "初高中"
  },
  {
    "subject": "物理",
    "title": "声与波实验室",
    "description": "改变频率和振幅，观察声波与绳波。",
    "url": "https://learn.dunbaobao.com/#labs/sound",
    "stage": "初高中"
  },
  {
    "subject": "地理",
    "title": "地理实验室",
    "description": "探索地月运动、行星公转和温室效应。",
    "url": "https://learn.dunbaobao.com/#labs/space",
    "stage": "初高中"
  },
  {
    "subject": "语文",
    "title": "语文标点实验",
    "description": "移动停顿位置，观察一句话的意思如何改变。",
    "url": "https://learn.dunbaobao.com/#labs/chinese/sentence",
    "stage": "初中"
  },
  {
    "subject": "英语",
    "title": "英语时态实验",
    "description": "切换主语与时间，比较动词形式。",
    "url": "https://learn.dunbaobao.com/#labs/english/tense",
    "stage": "初高中"
  },
  {
    "subject": "历史",
    "title": "历史事件排序",
    "description": "交换卡片，重建历史事件的先后顺序。",
    "url": "https://learn.dunbaobao.com/#labs/history/order",
    "stage": "初中"
  },
  {
    "subject": "历史",
    "title": "中国历史时间轴",
    "description": "从秦统一到新中国成立，按年代串联事件。",
    "url": "https://dunbaobao.com/?tool=history",
    "stage": "初中"
  },
  {
    "subject": "地理",
    "title": "中国地理拼图",
    "description": "配对省级行政区、行政中心与山河。",
    "url": "https://dunbaobao.com/?tool=geo",
    "stage": "初中"
  },
  {
    "subject": "语文",
    "title": "古诗词默写",
    "description": "看上句写下句，逐字核对易错字。",
    "url": "https://dunbaobao.com/?tool=lines",
    "stage": "初高中"
  },
  {
    "subject": "数学",
    "title": "动态几何画板",
    "description": "拖动顶点，观察三角形、外接圆和勾股关系。",
    "url": "https://dunbaobao.com/?tool=geometry",
    "stage": "初高中"
  },
  {
    "subject": "化学",
    "title": "元素周期表",
    "description": "探索 118 种元素，练习符号和常见化合价。",
    "url": "https://dunbaobao.com/?tool=elements",
    "stage": "初高中"
  },
  {
    "subject": "数学",
    "title": "口算双人赛",
    "description": "双人同屏，比一比谁先答对十题。",
    "url": "https://dunbaobao.com/?tool=duo",
    "stage": "初中"
  },
  {
    "subject": "英语",
    "title": "英语听写",
    "description": "按册听单词，检查拼写，重练错词。",
    "url": "https://dunbaobao.com/?tool=listen",
    "stage": "初中"
  },
  {
    "subject": "自习",
    "title": "番茄学习钟",
    "description": "专注 25 分钟，休息 5 分钟。",
    "url": "https://dunbaobao.com/?tool=focus",
    "stage": "初高中"
  },
  {
    "subject": "语文",
    "title": "诗经背诵",
    "description": "从《关雎》到《蒹葭》，遮住下句试背。",
    "url": "https://dunbaobao.com/?tool=poems",
    "stage": "初高中"
  },
  {
    "subject": "数学",
    "title": "分数练习",
    "description": "先自己算，再看通分、约分和运算过程。",
    "url": "https://dunbaobao.com/?tool=fractions",
    "stage": "初中"
  },
  {
    "subject": "地理",
    "title": "月相观察",
    "description": "选择日期，看月亮的亮面如何变化。",
    "url": "https://dunbaobao.com/?tool=moon",
    "stage": "初高中"
  },
  {
    "subject": "生物",
    "title": "自然选择",
    "description": "改变环境，追踪不同毛色兔子的数量。",
    "url": "https://learn.dunbaobao.com/#labs/bio/natural-selection",
    "stage": "初高中"
  },
  {
    "subject": "化学",
    "title": "搭建原子",
    "description": "组合质子、中子和电子，辨认元素。",
    "url": "https://learn.dunbaobao.com/#labs/chem/build-an-atom",
    "stage": "初高中"
  },
  {
    "subject": "地理",
    "title": "引力与轨道",
    "description": "观察地月运动，试试关闭引力会怎样。",
    "url": "https://learn.dunbaobao.com/#labs/space/gravity-and-orbits",
    "stage": "初高中"
  },
  {
    "subject": "物理",
    "title": "杠杆平衡",
    "description": "改变力和力臂，让跷跷板保持平衡。",
    "url": "https://learn.dunbaobao.com/#labs/motion/balancing-act",
    "stage": "初中"
  },
  {
    "subject": "英语",
    "title": "单词格斗 PK 赛",
    "description": "小学到初中，自选年级和册次，双人同屏对战。",
    "url": "https://dunbaobao.com/word-pk/",
    "stage": "初中"
  },
  {
    "subject": "英语",
    "title": "单词打卡",
    "description": "每天 15 个词，按年级和册次安排复习。",
    "url": "https://learn.dunbaobao.com/",
    "stage": "初中"
  },
  {
    "subject": "数学",
    "title": "函数实验室",
    "description": "拖动系数，看看直线和抛物线怎么变。",
    "url": "https://learn.dunbaobao.com/#math",
    "stage": "初高中"
  },
  {
    "subject": "化学",
    "title": "化学实验室",
    "description": "探究酸碱度、溶液浓度、分子结构与配平。",
    "url": "https://learn.dunbaobao.com/#labs/chem",
    "stage": "初高中"
  },
  {
    "subject": "物理",
    "title": "电路实验室",
    "description": "探索串并联、欧姆定律、静电与电磁感应。",
    "url": "https://learn.dunbaobao.com/#labs/power",
    "stage": "初高中"
  },
  {
    "subject": "物理",
    "title": "光学实验室",
    "description": "摆放镜子和透镜，观察光的反射与折射。",
    "url": "https://learn.dunbaobao.com/#labs/light",
    "stage": "初高中"
  },
  {
    "subject": "物理",
    "title": "力学实验室",
    "description": "探索运动、杠杆、单摆、弹簧和液体压强。",
    "url": "https://learn.dunbaobao.com/#labs/motion",
    "stage": "初高中"
  },
  {
    "subject": "语文",
    "title": "汉字笔顺",
    "description": "输入一个字，看笔顺，再自己写一遍。",
    "url": "https://hanziwriter.org/demo.html",
    "stage": "初中"
  },
  {
    "subject": "英语",
    "title": "英语词典",
    "description": "用英文、中文或单元名查找本册单词。",
    "url": "https://learn.dunbaobao.com/#words",
    "stage": "初中"
  },
  {
    "subject": "英语",
    "title": "复习清单",
    "description": "生词本 · 汇总不认识的词，按记忆间隔复习。",
    "url": "https://learn.dunbaobao.com/#wrong",
    "stage": "初中"
  }
];

// Unit ranges come from the existing reference banks. Topics are recommendations.
const guides = {
  '7-1': [7, [
    ['数学','有理数 · 数轴','math/number-line-integers'],
    ['数学','方程 · 等式的性质','math/equality-explorer-basics'],
    ['生物','细胞 · 物质运输','bio/membrane-transport'],
    ['地理','地球 · 太阳系','space/my-solar-system']
  ]],
  '7-2': [8, [
    ['数学','数据分析 · 平均数','math/mean-share-and-balance'],
    ['生物','人体循环 · 心率','bio/pulse'],
    ['生物','神经调节 · 神经元','bio/neuron'],
    ['地理','气候 · 温室效应','space/greenhouse-effect']
  ]],
  '8-1': [8, [
    ['物理','声现象 · 声音的传播','sound/sound-waves'],
    ['物理','光现象 · 光的折射','light/bending-light'],
    ['物理','透镜 · 凸透镜成像','light/geometric-optics'],
    ['物理','质量与密度 · 密度','science/density'],
    ['数学','三角形 · 几何探究','?tool=geometry']
  ]],
  '8-2': [8, [
    ['数学','一次函数 · 图像','math/graphing-lines'],
    ['数学','四边形 · 形状与性质','math/quadrilateral'],
    ['物理','压强 · 液体压强','motion/under-pressure'],
    ['物理','浮力 · 浮沉条件','science/buoyancy-basics'],
    ['物理','简单机械 · 杠杆','motion/balancing-act']
  ]],
  '9-1': [8, [
    ['数学','二次函数 · 抛物线','math/graphing-quadratics'],
    ['物理','电路 · 串联与并联','power/circuit-construction-kit-dc'],
    ['物理','电流与电阻 · 欧姆定律','power/ohms-law'],
    ['化学','物质构成 · 原子结构','chem/build-an-atom'],
    ['化学','分子与原子 · 分子模型','chem/build-a-molecule']
  ]],
  '9-2': [5, [
    ['数学','相似 · 比例关系','math/ratio-and-proportion'],
    ['物理','电与磁 · 磁场','power/magnet-and-compass'],
    ['物理','能源 · 能量转化','science/energy-forms-and-changes'],
    ['化学','溶液 · 浓度','chem/concentration'],
    ['化学','酸碱盐 · 酸碱度','chem/ph-scale-basics']
  ]]
};

// Each model uses whole-number slider positions and a reachable target.
const missions = {
 '7-1': {
  topic:'数学 · 有理数', title:'潜水员离海面还差几米？',
  story:'潜水员在海面下 12 米。先上浮 5 米，他现在在哪里？',
  choices:['水下 17 米','水下 7 米','水上 7 米'], correct:1,
  label:'上浮距离', unit:'米', start:5, max:12, model:x=>x-12,
  result:'相对海面高度', suffix:'米', goal:-2,
  why:'海面记作 0，水下用负数表示。上浮要做加法，−12 + 5 = −7。',
  test:'换个起点，从水下 18 米上浮到水下 3 米，需要上浮多少米？',
  answer:15, hint:'在数轴上，从 −18 向右走到 −3。', solution:'−3 − (−18) = 15 米。'
 },
 '7-2': {
  topic:'数学 · 平均数', title:'最后一场，要拿多少分？',
  story:'篮球队前两场得了 12 分和 18 分。如果第三场得 15 分，场均得分会怎样？',
  choices:['升高','降低','不变'], correct:2,
  label:'第三场得分',unit:'分',start:15,max:30,model:x=>(30+x)/3,
  result:'三场平均分',suffix:'分',goal:18,
  why:'前两场平均分是 15。新增的一场恰好得 15 分，平均数就不变。试试让三场总分达到 54 分。',
  test:'前两场仍得 12 和 18 分。想让三场平均分为 16，最后一场要得多少分？',
  answer:18,hint:'先算出三场共需要多少分，再减去前两场总分。',solution:'16 × 3 − 30 = 18 分。'
 },
 '8-1': {
  topic:'物理 · 声现象',title:'听见回声，山崖有多远？',
  story:'喊一声，2 秒后听到回声。声速按每秒 340 米计算，山崖离你多远？',
  choices:['340 米','680 米','170 米'],correct:0,
  label:'回声等待时间',unit:'秒',start:2,max:6,model:x=>170*x,
  result:'到山崖的距离',suffix:'米',goal:680,
  why:'声音要去一趟再回来。2 秒走了 680 米，单程只有一半，也就是 340 米。',
  test:'用同样的声速计算，3 秒后听见回声，山崖距离你多少米？',
  answer:510,hint:'3 秒是往返时间，先除以 2。',solution:'340 × 3 ÷ 2 = 510 米。'
 },
 '8-2': {
  topic:'物理 · 杠杆',title:'小力气也能赢跷跷板吗？',
  story:'左侧力矩为 60 牛·米，右侧用 20 牛的力竖直向下压，力臂为 2 米。哪边下沉？忽略杠杆自重。',
  choices:['右边','平衡','左边'],correct:2,
  label:'右侧力臂',unit:'米',start:2,max:6,model:x=>20*x,
  result:'右侧力矩',suffix:'牛·米',goal:60,
  why:'右侧力矩是 20 × 2 = 40 牛·米，比左侧小。把力臂调长，就能用同样的力产生更大的力矩。',
  test:'左侧仍为 60 牛·米。右侧改用 15 牛的力，平衡时力臂是多少米？',
  answer:4,hint:'找到一个数，乘以 15 恰好等于 60。',solution:'60 ÷ 15 = 4 米。'
 },
 '9-1': {
  topic:'物理 · 欧姆定律',title:'电阻翻倍，电流也翻倍吗？',
  story:'电压保持 12 伏。定值电阻从 2 欧换成 4 欧，电流会怎样变化？',
  choices:['变为两倍','减半','不变'],correct:1,
  label:'电阻',unit:'欧',min:1,start:4,max:12,model:x=>12/x,
  result:'电流',suffix:'安',goal:2,
  why:'电流等于电压除以电阻。12 ÷ 2 = 6 安，12 ÷ 4 = 3 安。电压一定时，电阻越大，电流越小。',
  test:'换成 9 伏电源，接入 3 欧的定值电阻，电流是多少安？',
  answer:3,hint:'把新电压除以新电阻。',solution:'9 ÷ 3 = 3 安。'
 },
 '9-2': {
  topic:'化学 · 溶液',title:'加一倍水，糖少了吗？',
  story:'100 克糖水中有 10 克糖。再加 100 克水并混匀，糖的质量分数是多少？',
  choices:['5%','10%','20%'],correct:0,
  label:'加水量',unit:'克',start:100,max:400,step:10,model:x=>1000/(100+x),
  result:'糖的质量分数',suffix:'%',goal:4,
  why:'加水只改变总质量。10 克糖分散在 200 克糖水里，质量分数就是 10 ÷ 200 × 100% = 5%。',
  test:'另一杯 100 克糖水含 12 克糖。加水 200 克后，糖的质量分数是百分之几？只填数字。',
  answer:4,hint:'糖仍然是 12 克，总质量是 300 克。',solution:'12 ÷ 300 × 100% = 4%。'
 }
};
