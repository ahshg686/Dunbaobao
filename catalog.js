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

// 题目、预测选项、正确索引、可调参数、观察量、模型、解释、迁移题与答案。
const dailyScience = [
 ['雪地靴为什么要做得又宽又大？',['减小压强','增大压强'],0,
  ['总接触面积','平方厘米',100,600,50], '压强（帕）',x=>4000000/x,
  '人和鞋总重按 400 牛计算。压力相同，接触面积越大，压强越小，就越不容易陷进雪里。',
  '面积从 200 变到 400 平方厘米，压强变成原来的几分之一？',2,'面积翻倍，压强减半。'],
 ['为什么先看到闪电，才听到雷声？',['光比声音慢','光比声音快'],1,
  ['听雷延迟','秒',1,10,1],'估算距离（米）',x=>340*x,
  '短距离内光的传播时间很短。声速按每秒 340 米估算，等待时间越长，雷声来源通常越远。',
  '相隔 5 秒听见雷声，估算距离是多少米？',1700,'340 × 5 = 1700 米。'],
 ['冰块浮在水里，露出的体积占多少？',['不到一半','超过一半'],0,
  ['冰块体积','立方厘米',10,100,10],'露出水面的体积（立方厘米）',x=>0.1*x,
  '把冰的密度近似看作水的九成。漂浮时排开的水和冰一样重，约九成体积浸在水里，一成露在外面。',
  '按这个模型，80 立方厘米冰块有多少立方厘米在水下？',72,'水下占九成，80 × 0.9 = 72。'],
 ['你朝镜子走 1 米，你与像的距离缩短多少？',['1 米','2 米'],1,
  ['人到平面镜的距离','米',1,8,1],'人与像的距离（米）',x=>2*x,
  '平面镜成像时，像到镜面的距离与人到镜面的距离相等。人前进 1 米，像也向镜面靠近 1 米。',
  '从离镜子 5 米走到 2 米，人和像的间距缩短了几米？',6,'原来相距 10 米，现在相距 4 米。'],
 ['一杯水倒入细量筒，水位会怎样？',['升高','降低'],0,
  ['圆柱形容器底面积','平方厘米',5,40,5],'水深（厘米）',x=>120/x,
  '同样的 120 毫升水占 120 立方厘米。直筒容器中，底面积乘水深等于水的体积。',
  '底面积为 15 平方厘米，水深多少厘米？',8,'120 ÷ 15 = 8 厘米。'],
 ['一杯水里不断加糖，糖全溶解时质量分数会怎样？',['下降','上升'],1,
  ['加入糖的质量','克',0,50,5],'糖的质量分数（%）',x=>100*x/(100+x),
  '100 克水中加入糖，假设全部溶解。分母是糖和水的总质量，分子是糖的质量。',
  '100 克水中加 25 克糖，糖的质量分数是百分之几？',20,'25 ÷ 125 × 100% = 20%。'],
 ['骑车速度翻倍，走同一段路用时呢？',['减半','翻倍'],0,
  ['骑行速度','千米/时',6,24,2],'骑完 6 千米的时间（分钟）',x=>360/x,
  '匀速骑行，时间等于路程除以速度。算出小时数后，乘 60 换算成分钟。',
  '以每小时 12 千米骑行，走完 6 千米用几分钟？',30,'6 ÷ 12 = 0.5 小时，也就是 30 分钟。'],
 ['潜得越深，水的压强越大吗？',['不变','越大'],1,
  ['水下深度','米',1,12,1],'水产生的压强（千帕）',x=>10*x,
  '只看淡水产生的压强，重力加速度取 10 m/s²。深度每增加 1 米，压强约增加 10 千帕。',
  '从水下 2 米到 7 米，水产生的压强增加多少千帕？',50,'深度增加 5 米，压强增加 50 千帕。'],
 ['同一盏灯多开一小时，会多耗电吗？',['会','不会'],0,
  ['开灯时间','小时',1,12,1],'耗电量（瓦时）',x=>20*x,
  '恒定功率为 20 瓦的灯，每工作 1 小时消耗 20 瓦时电能。功率乘时间就是耗电量。',
  '两盏相同的灯各开 3 小时，共耗电多少瓦时？',120,'2 × 20 × 3 = 120 瓦时。'],
 ['一根绳子对折两次，会有几层？',['3 层','4 层'],1,
  ['对折次数','次',0,7,1],'理想层数（层）',x=>2**x,
  '每次把所有绳段一起对折，层数都翻倍。模型忽略绳子的厚度和弯折限制。',
  '对折 5 次后有几层？',32,'从 1 层开始，依次变成 2、4、8、16、32 层。'],
 ['地图放大两倍，两地实地距离会变吗？',['不会','也翻倍'],0,
  ['原地图上的长度','厘米',1,10,1],'实地距离（千米）',x=>5*x,
  '原图比例尺为 1∶500000，图上 1 厘米表示实地 5 千米。放大图片时，屏幕上的长度和比例尺图形一起变化。',
  '原图上两地相距 7 厘米，实地相距几千米？',35,'7 × 5 = 35 千米。'],
 ['想把影子拉长，应该离路灯更近还是更远？',['更近','更远'],1,
  ['人离灯杆的水平距离','米',1,10,1],'影长（米）',x=>x/2,
  '把灯看成离地 4.5 米的点光源。人高 1.5 米，地面水平。由相似三角形，影长是人到灯杆距离的一半。',
  '想让影长达到 4 米，人应离灯杆几米？',8,'4 × 2 = 8 米。'],
 ['一枚公平硬币连抛三次，全是正面有多难？',['比一半小','正好一半'],0,
  ['独立抛掷次数','次',1,8,1],'全为正面的概率（%）',x=>100/2**x,
  '每一次独立抛掷出现正面的概率都是二分之一。想要每次都正面，次数每多一次，概率就减半。',
  '连续四次都为正面的概率是几分之一？',16,'2 × 2 × 2 × 2 = 16，所以是十六分之一。'],
 ['盐水中的水蒸发时，盐会跟着消失吗？',['盐也蒸发','盐留下来'],1,
  ['蒸发的水','克',0,60,5],'剩余盐水质量（克）',x=>100-x,
  '在 100 克含 5 克食盐的盐水中，假定只有水蒸发、没有液滴飞溅，食盐仍为 5 克。水少了，盐水会变浓。',
  '蒸发 50 克水后，食盐的质量分数是百分之几？',10,'5 ÷ 50 × 100% = 10%。']
];

const scienceHints=[
 '想想压力不变时，面积扩大了几倍。','每秒传 340 米，一共走了 5 秒。',
 '水下体积占总体积的九成。','你和镜子里的像都向镜面移动了 3 米。',
 '体积除以底面积，注意 1 毫升等于 1 立方厘米。','先算糖水总质量，再用糖的质量除以它。',
 '先算骑行用了几小时，再换算成分钟。','只计算增加的深度，每米增加 10 千帕。',
 '两盏灯的总功率是多少？再乘开灯时间。','从 1 开始，连续乘 5 次 2。',
 '原图上的每厘米代表 5 千米。','人到灯杆的距离是影长的两倍。',
 '写出四个二分之一相乘的算式，只算分母。','先算剩余盐水的质量，食盐仍有 5 克。'
];

// 每站包含固定标识、知识点、工具入口、问题、选项、正确选项、提示和解析。
const regions = [
 {name:'数学王国',icon:'📐',badge:'图形侦探',stops:[
 ['axis','数轴','math/number-line-integers','小车在 −3 处，先向右走 5 格，再向左走 1 格。它停在哪里？',['−9','1','3'],1,'向右加，向左减。','−3 + 5 − 1 = 1。起点也要算进去。'],
 ['slope','直线','math/graphing-lines','骑车每分钟走 200 米，已经走了 500 米。以接下来的分钟数为横轴、总路程为纵轴，直线斜率是多少？',['200','500','700'],0,'斜率表示每多用一分钟，路程增加多少。','每分钟增加 200 米。500 米决定起点的高度。'],
 ['arch','抛物线','math/graphing-quadratics','拱门高度满足 y = 9 − (x − 2)²，单位为米。拱门最高处有多高？',['2 米','7 米','9 米'],2,'平方项最小可以是多少？','x = 2 时，平方项为 0，此时 y 最大，等于 9。']
 ]},
 {name:'物理世界',icon:'🔭',badge:'现象解码员',stops:[
 ['mirror','光的折射','light/bending-light','光从空气斜射入水中，折射光线通常会怎样？',['靠近法线','远离法线','沿原方向'],0,'法线垂直于水面。试试比较两侧光线与法线的夹角。','水的折射率比空气大，折射角小于入射角。'],
 ['seesaw','杠杆','motion/balancing-act','左侧 30 牛的力，力臂为 2 米。右侧力臂为 3 米，平衡时需要多大的力？忽略杠杆自重。',['45 牛','30 牛','20 牛'],2,'平衡时两侧的力与力臂的乘积相等。','30 × 2 ÷ 3 = 20 牛。力臂长的一侧更省力。'],
 ['wires','电路','power/circuit-construction-kit-dc','两盏灯并联在理想电源上。断开一盏灯所在的支路，另一盏灯怎样？',['熄灭','亮度不变','变暗'],1,'另一条支路两端的电压变了吗？','另一盏灯仍接在同一电压下，亮度不变。']
 ]},
 {name:'化学工坊',icon:'⚗️',badge:'微观观察员',stops:[
 ['proton','原子','chem/build-an-atom','一个中性原子有 6 个质子和 7 个中子，它有几个电子？',['7','13','6'],2,'中子不带电。','质子和电子的电荷恰好抵消，所以有 6 个电子。'],
 ['molecule','分子','chem/build-a-molecule','两个水分子共含几个氢原子？',['4','2','6'],0,'一个水分子写作 H₂O。','每个水分子有 2 个氢原子，两个就有 4 个。'],
 ['acid','酸碱度','chem/ph-scale-basics','常温下，哪一杯水溶液的酸性最强？',['pH 7','pH 3','pH 5'],1,'在这些数值中，pH 越低，酸性越强。','3 小于 5 和 7，所以 pH 为 3 的溶液酸性最强。']
 ]},
 {name:'生命星球',icon:'🌱',badge:'生命观察员',stops:[
 ['membrane','细胞膜','bio/membrane-transport','细胞能允许某些物质进入，同时阻挡另一些物质，主要靠哪种结构？',['细胞核','细胞膜','线粒体'],1,'想想哪一层直接接触外部环境。','细胞膜具有选择透过性，能调节物质的进出。'],
 ['pulse','心率','bio/pulse','假设节律均匀，15 秒内数到 19 次心跳，折算每分钟多少次？',['76','57','95'],0,'一分钟有几个 15 秒？','60 ÷ 15 = 4，19 × 4 = 76。'],
 ['chain','食物链','bio/eco','草 → 兔 → 狐狸。能量沿食物链传递时，能传到下一级的能量通常怎样变化？',['增加','不变','减少'],2,'生物自身的生命活动也需要能量。','只有部分能量能被下一级利用，所以越往上传递的能量通常越少。']
 ]},
 {name:'地球探险',icon:'🌍',badge:'星空领航员',stops:[
 ['day','昼夜','space/my-solar-system','地球上大多数地方每天经历昼夜交替，主要原因是什么？',['地球自转','地球公转','月球公转'],0,'想象地球仪在灯光前绕地轴转动。','地球自转使同一地点交替朝向和背向太阳。'],
 ['moon','月相','月相观察','平常看到的月亮为什么会有阴晴圆缺？',['月亮改变形状','地球每天挡住阳光','可见的受光部分变化'],2,'想一想太阳照亮的半个月球，从地球上能看到多少。','月球绕地球运动，我们能看到的受光部分随之变化。地球的影子遮住月球会形成月食。'],
 ['climate','气候','space/greenhouse-effect','温室气体主要通过吸收地面发出的哪类辐射影响地表温度？',['可见光','红外辐射','无线电波'],1,'地面会以热辐射的方式释放能量。','温室气体吸收并向各个方向发射红外辐射，其中一部分返回地表。']
 ]},
 {name:'英语大陆',icon:'📚',badge:'英语小向导',stops:[
 ['borrow','词义','英语词典','你向朋友借一本书，应该怎样问？',['Can I lend your book?','Can I borrow your book?','Can I return your book?'],1,'从自己的角度想，是借入还是借出？','borrow 表示借入，lend 表示借出，return 表示归还。'],
 ['past','时态','英语时态实验','Yesterday we ___ to the museum.',['go','goes','went'],2,'Yesterday 提示动作发生在过去。','go 的过去式是 went。这句话表示昨天我们去了博物馆。'],
 ['plural','拼写','英语听写','One child, two ___.',['children','childs','childes'],0,'这是一个不规则复数。','child 的复数是 children，不能直接加 s。']
 ]}
];
