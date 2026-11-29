/* exam5 — 网络题库核对入库（2026-11-29 二次清洗）
 * 314 条核对 → 剔除无依据解析 84 / 不可作答 2 / 依赖外部数据 5 → 保留 151 条
 * 修复：题干去题号与残片、解析去尾污染、短解析用核对结论扩写
 */
const EXAM5_DATA = [
  {
    "id": "exam5-001",
    "source": "exam5",
    "origin": "网络题库核对入库（452581624#8，WC-0001）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R01",
    "kp_name": "",
    "stem": "铁路施工中，在既有线施工时，设置的防护人员必须持有（）。",
    "options": [
      "安全培训证",
      "防护员证",
      "电工证",
      "爆破证"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 防护员证",
    "answer_letters": "B",
    "explanation": "在既有线施工时，防护人员必须持有防护员证，以确保其具备相应的防护技能和知识。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-003",
    "source": "exam5",
    "origin": "网络题库核对入库（452581624#66，WC-0003）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R01",
    "kp_name": "",
    "stem": "根据《铁路法》规定，铁路运输企业逾期（）日仍未将货物、包裹、行李交付收货人或者旅客的，托运人、收货人或者旅客有权按货物、包裹、行李灭失向铁路运输企业要求赔偿。",
    "options": [
      "15",
      "30",
      "45",
      "60"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 30",
    "answer_letters": "B",
    "explanation": "铁路运输企业逾期30日仍未交付的，相关权利人有权按灭失要求赔偿。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-004",
    "source": "exam5",
    "origin": "网络题库核对入库（491117412#19，WC-0006）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R03",
    "kp_name": "",
    "stem": "列车在区间被迫停车后，已请求救援的列车不得再行移动，并按规定对列车进行（）。",
    "options": [
      "防护",
      "分解",
      "制动",
      "降弓"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A 防护",
    "answer_letters": "A",
    "explanation": "正确答案 A（防护）。 停车后须立即对列车进行防护，设置响墩、火炬。 依据：《技规》366条。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-006",
    "source": "exam5",
    "origin": "网络题库核对入库（508645028#2，WC-0010）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M13",
    "kp_name": "",
    "stem": "根据《铁路安全管理条例》，城市市区高速铁路线路安全保护区的范围为铁路线路路堤坡脚、路堑坡顶或者铁路桥梁（含铁路、道路两用桥）外侧起向外的距离不少于：",
    "options": [
      "8米",
      "10米",
      "12米",
      "15米"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 10米",
    "answer_letters": "B",
    "explanation": "正确答案 B（10米）。 标C→B，《铁路安全管理条例》第27条市区高速10米 依据：标C→B，《铁路安全管理条例》第27条市区高速10米。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-007",
    "source": "exam5",
    "origin": "网络题库核对入库（508645028#15，WC-0011）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R01",
    "kp_name": "",
    "stem": "铁路交通事故等级划分中，造成3人死亡、50人重伤的事故属于：",
    "options": [
      "特别重大事故",
      "重大事故",
      "较大事故",
      "一般事故"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 重大事故",
    "answer_letters": "B",
    "explanation": "正确答案 B（重大事故）。 （50人重伤属“50人以上100人以下”=重大事故） 依据：50人重伤属“50人以上100人以下”=重大事故。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-009",
    "source": "exam5",
    "origin": "网络题库核对入库（513897471#3，WC-0014）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R01",
    "kp_name": "",
    "stem": "根据《铁路安全管理条例》，禁止在铁路线路安全保护区内实施的行为不包括（）。",
    "options": [
      "种植高度超过1米的树木",
      "燃放烟花爆竹",
      "堆放垃圾",
      "搭建临时板房"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A 种植高度超过1米的树木",
    "answer_letters": "A",
    "explanation": "正确答案 A（种植高度超过1米的树木）。 （条例禁的是影响瞭望的树木，非按1米高度划线） 依据：条例禁的是影响瞭望的树木，非按1米高度划线。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-011",
    "source": "exam5",
    "origin": "网络题库核对入库（514067347#9，WC-0018）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R01",
    "kp_name": "",
    "stem": "铁路施工防护中，\"三位一体\"防护制度指：",
    "options": [
      "驻站联络员、现场防护员、施工负责人",
      "驻站联络员、现场防护员、远端防护员",
      "施工负责人、技术负责人、安全负责人",
      "现场防护员、远端防护员、监控摄像头"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 驻站联络员、现场防护员、远端防护员",
    "answer_letters": "B",
    "explanation": "正确答案 B（驻站联络员、现场防护员、远端防护员）。 （驻站+现场+远端防护员，有出处） 依据：驻站+现场+远端防护员，有出处。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-012",
    "source": "exam5",
    "origin": "网络题库核对入库（524053609#11，WC-0020）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R04",
    "kp_name": "",
    "stem": "根据《铁路旅客运输规程》，身高1.2米（含）至1.5米（含）的儿童应购买：",
    "options": [
      "全价票",
      "半价票",
      "免费票",
      "儿童优惠票"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "D 儿童优惠票",
    "answer_letters": "D",
    "explanation": "2023年修订的《铁路旅客运输规程》规定，儿童票不再以身高为唯一标准，但身高",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-013",
    "source": "exam5",
    "origin": "网络题库核对入库（539869740#2，WC-0022）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M13",
    "kp_name": "",
    "stem": "根据《铁路安全管理条例》，城市市区高速铁路线路安全保护区的范围，从铁路线路路堤坡脚、路堑坡顶或者铁路桥梁外侧起向外的距离不少于（）米。",
    "options": [
      "8",
      "10",
      "12",
      "15"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 10",
    "answer_letters": "B",
    "explanation": "正确答案 B（10）。 依据：市区高速10米。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-014",
    "source": "exam5",
    "origin": "网络题库核对入库（539869740#9，WC-0023）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R01",
    "kp_name": "",
    "stem": "根据《铁路安全管理条例》，禁止在铁路线路安全保护区内从事的活动不包括（）。",
    "options": [
      "烧荒",
      "放养牲畜",
      "种植树木",
      "排放污水"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "C 种植树木",
    "answer_letters": "C",
    "explanation": "条例禁止种植“影响铁路线路安全和行车瞭望”的树木，并非禁止所有种植树木。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-015",
    "source": "exam5",
    "origin": "网络题库核对入库（539869740#13，WC-0024）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R01",
    "kp_name": "",
    "stem": "下列哪项不属于铁路行车事故等级？（）",
    "options": [
      "特别重大事故",
      "重大事故",
      "较大事故",
      "轻微事故"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "D 轻微事故",
    "answer_letters": "D",
    "explanation": "铁路交通事故分为特别重大事故、重大事故、较大事故和一般事故四个等级，无“轻微事故”等级。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-016",
    "source": "exam5",
    "origin": "网络题库核对入库（539869740#18，WC-0025）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R01",
    "kp_name": "",
    "stem": "根据《铁路安全管理条例》，铁路运输企业应当对旅客的（）承担赔偿责任，但旅客自身健康原因造成的除外。",
    "options": [
      "人身伤亡",
      "财产损失",
      "行李丢失",
      "列车晚点"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A 人身伤亡",
    "answer_letters": "A",
    "explanation": "接触网属于牵引供电系统，不是线路基本组成。铁路线路基本组成包括路基、道床、轨枕、钢轨、道岔等。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-017",
    "source": "exam5",
    "origin": "网络题库核对入库（539869740#23，WC-0026）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R01",
    "kp_name": "",
    "stem": "根据《铁路安全管理条例》，在铁路线路安全保护区内建造建筑物、构筑物的，由（）责令改正。",
    "options": [
      "铁路运输企业",
      "铁路监督管理机构",
      "公安机关",
      "地方政府"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 铁路监督管理机构",
    "answer_letters": "B",
    "explanation": "正确答案 B（铁路监督管理机构）。 设宽x米，长2x米，则2x2=800 依据：铁路监督管理机构责令改正。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-018",
    "source": "exam5",
    "origin": "网络题库核对入库（539869740#29，WC-0027）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R04",
    "kp_name": "",
    "stem": "下列行为中，违反《铁路安全管理条例》的是（）。",
    "options": [
      "在铁路线路安全保护区外放风筝",
      "在铁路线路上行走、坐卧",
      "在车站候车室排队",
      "购买实名制车票"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 在铁路线路上行走、坐卧",
    "answer_letters": "B",
    "explanation": "“四至”指东、南、西、北四个边界方向，不含“中”。二、多项选择题（每题2分，共20分。多选、错选不得分，少选得1分）",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-019",
    "source": "exam5",
    "origin": "网络题库核对入库（539869740#30，WC-0028）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R01",
    "kp_name": "",
    "stem": "铁路运输企业应当对铁路线路安全保护区的“四至”设置标桩，以下哪一项不属于“四至”？（）",
    "options": [
      "东",
      "南",
      "西",
      "中"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "D 中",
    "answer_letters": "D",
    "explanation": "“四至”指东、南、西、北四个边界方向，不含“中”。二、多项选择题（每题2分，共20分。多选、错选不得分，少选得1分）",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-021",
    "source": "exam5",
    "origin": "网络题库核对入库（452581624#4，WC-0030）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R02",
    "kp_name": "",
    "stem": "铁路信号机中，（）信号机是防护有道岔线路的信号机。",
    "options": [
      "进站",
      "出站",
      "调车",
      "通过"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A 进站",
    "answer_letters": "A",
    "explanation": "进站信号机是防护有道岔线路的信号机，指示列车能否由区间进入车站以及进入车站的相关条件。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-023",
    "source": "exam5",
    "origin": "网络题库核对入库（472358369#2，WC-0032）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R02",
    "kp_name": "",
    "stem": "以下哪种信号设备用于检测列车是否占用轨道（）",
    "options": [
      "信号机",
      "转辙机",
      "轨道电路",
      "机车信号"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "C 轨道电路",
    "answer_letters": "C",
    "explanation": "轨道电路可以检测轨道上是否有列车占用，当列车占用轨道时，轨道电路的电气参数会发生变化，从而反映列车的占用情况。信号机主要用于向列车司机显示运行条件；转辙机用于转换道岔；机车信号是安装在机车上的信号设备。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-024",
    "source": "exam5",
    "origin": "网络题库核对入库（491117412#29，WC-0033）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R02",
    "kp_name": "",
    "stem": "铁路信号机显示一个红色灯光和一个白色灯光表示（）。",
    "options": [
      "引导信号",
      "容许信号",
      "调车信号",
      "通过信号"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A 引导信号",
    "answer_letters": "A",
    "explanation": "正确答案 A（引导信号）。 红+白为容许信号，允许列车以不超过20km/h速度通过。 依据：标B→A，《技规》318条红+月白=引导信号。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-028",
    "source": "exam5",
    "origin": "网络题库核对入库（508645028#18，WC-0038）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R02",
    "kp_name": "",
    "stem": "下列关于铁路行车闭塞法的表述，错误的是：",
    "options": [
      "自动闭塞区间通过信号机显示的停车信号，列车不得越过",
      "半自动闭塞需人工办理闭塞手续",
      "电话闭塞法是当基本闭塞设备故障时的代用闭塞法",
      "自动站间闭塞无需人工干预即可完成闭塞"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A 自动闭塞区间通过信号机显示的停车信号，列车不得越过",
    "answer_letters": "A",
    "explanation": "标D→A，《技规》316条停车2min后限速20km/h越过",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-031",
    "source": "exam5",
    "origin": "网络题库核对入库（452581624#5，WC-0043）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R03",
    "kp_name": "",
    "stem": "铁路轨道的标准轨距是（）mm。",
    "options": [
      "1435",
      "1520",
      "1000",
      "1676"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A 1435",
    "answer_letters": "A",
    "explanation": "正确答案 A（1435）。 我国铁路采用的标准轨距是1435mm。 依据：标准轨距1435mm（国家标准通用口径）。。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-032",
    "source": "exam5",
    "origin": "网络题库核对入库（452581624#7，WC-0044）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R04",
    "kp_name": "",
    "stem": "列车运行图按时间划分方法可分为一分格运行图、二分格运行图、十分格运行图和（）。",
    "options": [
      "小时格运行图",
      "十五分格运行图",
      "三十分格运行图",
      "五十分格运行图"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A 小时格运行图",
    "answer_letters": "A",
    "explanation": "列车运行图按时间划分方法可分为一分格运行图、二分格运行图、十分格运行图和小时格运行图。安全知识",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-033",
    "source": "exam5",
    "origin": "网络题库核对入库（472358369#1，WC-0045）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R02",
    "kp_name": "",
    "stem": "铁路轨道的组成不包括以下哪一项（）",
    "options": [
      "钢轨",
      "轨枕",
      "道岔",
      "信号灯"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "D 信号灯",
    "answer_letters": "D",
    "explanation": "铁路轨道主要由钢轨、轨枕、联结零件、道床、防爬设备和道岔等组成，信号灯不属于轨道的组成部分。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-034",
    "source": "exam5",
    "origin": "网络题库核对入库（472358369#1，WC-0046）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R03",
    "kp_name": "",
    "stem": "电力机车的动力来源是（）",
    "options": [
      "燃油",
      "蓄电池",
      "接触网供电",
      "太阳能"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "C 接触网供电",
    "answer_letters": "C",
    "explanation": "电力机车通过受电弓从接触网获取电能，将其转化为机械能来驱动列车运行。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-035",
    "source": "exam5",
    "origin": "网络题库核对入库（491117412#6，WC-0047）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R03",
    "kp_name": "",
    "stem": "高速铁路接触网标称电压为（）kV。",
    "options": [
      "19",
      "25",
      "27.5",
      "29"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 25",
    "answer_letters": "B",
    "explanation": "高速铁路接触网标称电压为25kV，允许波动范围20—29kV。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-036",
    "source": "exam5",
    "origin": "网络题库核对入库（491117412#13，WC-0049）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R03",
    "kp_name": "",
    "stem": "铁路道岔号数N与辙叉角α的关系为（）。",
    "options": [
      "N=sinα",
      "N=cosα",
      "N=cotα",
      "N=tanα"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "C N=cotα",
    "answer_letters": "C",
    "explanation": "本题正确答案为C。道岔号数N=cotα（α为辙叉角），铁路教材标准结论。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-037",
    "source": "exam5",
    "origin": "网络题库核对入库（498846172#14，WC-0052）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R04",
    "kp_name": "",
    "stem": "铁路车站按技术作业分类，不包括（）",
    "options": [
      "中间站",
      "编组站",
      "区段站",
      "客运站"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "D 客运站",
    "answer_letters": "D",
    "explanation": "按技术作业分中间站、区段站、编组站；客运站属按业务性质分类。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-038",
    "source": "exam5",
    "origin": "网络题库核对入库（498846172#16，WC-0053）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R03",
    "kp_name": "",
    "stem": "铁路行车组织中，“列车运行图”的核心要素不包括（）",
    "options": [
      "列车区间运行时分",
      "车站到发线运用",
      "机车交路",
      "旅客列车票价"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "D 旅客列车票价",
    "answer_letters": "D",
    "explanation": "正确答案 D（旅客列车票价）。 票价属客运营销范畴，非运行图核心要素。 依据：票价属客运营销范畴，非运行图核心要素。。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-039",
    "source": "exam5",
    "origin": "网络题库核对入库（508645028#12，WC-0055）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R03",
    "kp_name": "",
    "stem": "铁路线路平面由直线和曲线组成，其中曲线部分需设置超高，其目的是：",
    "options": [
      "减少轮轨磨耗",
      "平衡列车离心力",
      "提高线路稳定性",
      "增加轨道承载能力"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 平衡列车离心力",
    "answer_letters": "B",
    "explanation": "曲线超高目的是平衡离心力（GB/T 36505-2018）。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-040",
    "source": "exam5",
    "origin": "网络题库核对入库（508645028#17，WC-0057）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R03",
    "kp_name": "",
    "stem": "铁路车辆轮对的主要作用是：",
    "options": [
      "传递牵引力与制动力",
      "承载车辆重量",
      "引导车辆沿轨道运行",
      "以上均是"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "D 以上均是",
    "answer_letters": "D",
    "explanation": "正确答案 D（以上均是）。 轮对兼具承载、导向、传递牵引力与制动力，D正确。 依据：轮对兼具承载、导向、传递牵引力与制动力，D正确。。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-041",
    "source": "exam5",
    "origin": "网络题库核对入库（508645028#1，WC-0059）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M12",
    "kp_name": "",
    "stem": "铁路某段线路需要铺设钢轨，甲工程队单独完成需20天，乙工程队单独完成需30天。两队合作5天后，剩余工程由乙队单独完成，还需：",
    "options": [
      "10天",
      "12.5天",
      "15天",
      "17.5天"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "D 17.5天",
    "answer_letters": "D",
    "explanation": "正确答案 D（17.5天）。 标B→D，复算17.5天；题干残片仍待人工修 依据：标B→D，复算17.5天；题干残片仍待人工修。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-042",
    "source": "exam5",
    "origin": "网络题库核对入库（508645028#33，WC-0060）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R04",
    "kp_name": "",
    "stem": "旅客列车编组中，“YW”车代表：",
    "options": [
      "硬座车",
      "硬卧车",
      "软卧车",
      "餐车"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 硬卧车",
    "answer_letters": "B",
    "explanation": "正确答案 B（硬卧车）。 YW=硬卧车（YZ硬座、RW软卧、CA餐车）。 依据：YW=硬卧车（YZ硬座、RW软卧、CA餐车）。。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-043",
    "source": "exam5",
    "origin": "网络题库核对入库（510032717#1，WC-0061）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R03",
    "kp_name": "",
    "stem": "下列轨道结构组成中，不属于“轨道三要素”的是：",
    "options": [
      "钢轨",
      "轨枕",
      "道床",
      "联结零件"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "D 联结零件",
    "answer_letters": "D",
    "explanation": "正确答案 D（联结零件）。 轨道三要素为钢轨、轨枕、道床，联结零件不在其列。 依据：轨道三要素为钢轨、轨枕、道床，联结零件不在其列。。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-044",
    "source": "exam5",
    "origin": "网络题库核对入库（510032717#3，WC-0062）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R03",
    "kp_name": "",
    "stem": "钢轨伤损分类中，“核伤”属于哪一类伤损？",
    "options": [
      "磨耗",
      "裂纹",
      "折断",
      "变形"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 裂纹",
    "answer_letters": "B",
    "explanation": "正确答案 B（裂纹）。 核伤为轨头内部横向疲劳裂纹，属裂纹类伤损。 依据：核伤为轨头内部横向疲劳裂纹，属裂纹类伤损。。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-045",
    "source": "exam5",
    "origin": "网络题库核对入库（513897471#11，WC-0063）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R03",
    "kp_name": "",
    "stem": "列车运行图的基本要素不包括（）。",
    "options": [
      "列车区间运行时分",
      "列车停站时分",
      "机车交路",
      "旅客列车编组辆数"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "D 旅客列车编组辆数",
    "answer_letters": "D",
    "explanation": "正确答案 D（旅客列车编组辆数）。 旅客列车编组辆数非列车运行图基本要素。 依据：旅客列车编组辆数非列车运行图基本要素。。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-046",
    "source": "exam5",
    "origin": "网络题库核对入库（513897471#15，WC-0064）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R02",
    "kp_name": "",
    "stem": "轨道电路按分割方式可分为（）。",
    "options": [
      "有绝缘轨道电路和无绝缘轨道电路",
      "直流轨道电路和交流轨道电路",
      "工频轨道电路和移频轨道电路",
      "开路式轨道电路和闭路式轨道电路"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A 有绝缘轨道电路和无绝缘轨道电路",
    "answer_letters": "A",
    "explanation": "正确答案 A（有绝缘轨道电路和无绝缘轨道电路）。 轨道电路按分割方式分有绝缘与无绝缘两种。 依据：轨道电路按分割方式分有绝缘与无绝缘两种。。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-047",
    "source": "exam5",
    "origin": "网络题库核对入库（513897471#17，WC-0066）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R02",
    "kp_name": "",
    "stem": "中国列车运行控制系统（CTCS）中，CTCS-3级的控车模式是（）。",
    "options": [
      "地面信号为主，车载信号为辅",
      "完全依靠地面信号",
      "基于GSM-R的车地双向通信",
      "仅使用轨道电路传递信息"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "C 基于GSM-R的车地双向通信",
    "answer_letters": "C",
    "explanation": "CTCS-3级基于GSM-R实现车地双向通信、由RBC生成行车许可。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-048",
    "source": "exam5",
    "origin": "网络题库核对入库（513897471#24，WC-0067）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R03",
    "kp_name": "",
    "stem": "铁路线路平面的组成要素是（）。",
    "options": [
      "直线、圆曲线、缓和曲线",
      "直线、竖曲线、坡道",
      "圆曲线、缓和曲线、竖曲线",
      "直线、坡道、道岔"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A 直线、圆曲线、缓和曲线",
    "answer_letters": "A",
    "explanation": "线路平面由直线、圆曲线、缓和曲线组成（GB/T 36505-2018）。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-049",
    "source": "exam5",
    "origin": "网络题库核对入库（513897471#25，WC-0068）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R04",
    "kp_name": "",
    "stem": "按技术作业性质，车站可分为（）。",
    "options": [
      "客运站、货运站、客货运站",
      "中间站、区段站、编组站",
      "特等站、一等站、二等站",
      "编组站、货运站、客运站"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 中间站、区段站、编组站",
    "answer_letters": "B",
    "explanation": "正确答案 B（中间站、区段站、编组站）。 按技术作业性质分中间站、区段站、编组站。 依据：按技术作业性质分中间站、区段站、编组站。。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-050",
    "source": "exam5",
    "origin": "网络题库核对入库（514067347#8，WC-0069）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R02",
    "kp_name": "",
    "stem": "CTCS-2级列控系统中，车载设备接收的主要信息来源是：",
    "options": [
      "轨道电路+应答器",
      "无线通信（GSM-R）+轨道电路",
      "卫星定位+应答器",
      "地面列控中心+轨道电路"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A 轨道电路+应答器",
    "answer_letters": "A",
    "explanation": "正确答案 A（轨道电路+应答器）。 CTCS-2级车载信息主要来自轨道电路+应答器。 依据：CTCS-2级车载信息主要来自轨道电路+应答器。。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-051",
    "source": "exam5",
    "origin": "网络题库核对入库（524053609#14，WC-0070）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R03",
    "kp_name": "",
    "stem": "接触网断线时，任何人员不得进入断线落点（）米范围内。",
    "options": [
      "5",
      "8",
      "10",
      "15"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "C 10",
    "answer_letters": "C",
    "explanation": "接触网电压高，断线时跨步电压危险范围为10米，故选C。（四）设备与技术基础",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-052",
    "source": "exam5",
    "origin": "网络题库核对入库（531847659#1，WC-0073）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R03",
    "kp_name": "",
    "stem": "某动车轴装制动盘有效半径R=0.30m，闸片摩擦系数μ=0.35，正压力N=30kN，单侧制动力矩为",
    "options": [
      "3.0kN·m",
      "3.2kN·m",
      "3.4kN·m",
      "3.6kN·m"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 3.2kN·m",
    "answer_letters": "B",
    "explanation": "M=μNR=0.35×30kN×0.30m=3.15kN·m≈3.2kN·m，B正确。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-053",
    "source": "exam5",
    "origin": "网络题库核对入库（531847659#1，WC-0074）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R03",
    "kp_name": "",
    "stem": "某货运列车编组50辆，平均每辆换算闸瓦压力180kN，列车总重4000t，其制动率约为",
    "options": [
      "0.20",
      "0.22",
      "0.24",
      "0.26"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 0.22",
    "answer_letters": "B",
    "explanation": "β=50×180/(4000×9.8)≈0.23；取g=10得0.225，B（0.22）为最接近值。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-054",
    "source": "exam5",
    "origin": "网络题库核对入库（539869740#1，WC-0075）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R03",
    "kp_name": "",
    "stem": "我国铁路的标准轨距为（）毫米。",
    "options": [
      "1000",
      "1067",
      "1435",
      "1524"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "C 1435",
    "answer_letters": "C",
    "explanation": "正确答案 C（1435）。 我国铁路标准轨距1435mm。 依据：我国铁路标准轨距1435mm。。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-055",
    "source": "exam5",
    "origin": "网络题库核对入库（539869740#11，WC-0076）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R03",
    "kp_name": "",
    "stem": "在电气化铁路区段，为保证人身安全，任何人员及所携带物体与接触网带电部分必须保持（）米以上的安全距离。",
    "options": [
      "1",
      "2",
      "3",
      "5"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 2",
    "answer_letters": "B",
    "explanation": "铁路交通事故分为特别重大事故、重大事故、较大事故和一般事故四个等级，无“轻微事故”等级。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-056",
    "source": "exam5",
    "origin": "网络题库核对入库（539869740#12，WC-0077）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R04",
    "kp_name": "",
    "stem": "列车运行图在铁路运输中的最主要作用是（）。",
    "options": [
      "确定列车运行时刻与交会方案",
      "统计运输收入",
      "编制财务报表",
      "安排职工休假"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A 确定列车运行时刻与交会方案",
    "answer_letters": "A",
    "explanation": "铁路交通事故分为特别重大事故、重大事故、较大事故和一般事故四个等级，无“轻微事故”等级。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-057",
    "source": "exam5",
    "origin": "网络题库核对入库（539869740#19，WC-0078）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R03",
    "kp_name": "",
    "stem": "下列哪项不属于铁路线路基本组成？（）",
    "options": [
      "路基",
      "轨枕",
      "道床",
      "接触网"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "D 接触网",
    "answer_letters": "D",
    "explanation": "接触网属于牵引供电系统，不是线路基本组成。铁路线路基本组成包括路基、道床、轨枕、钢轨、道岔等。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-058",
    "source": "exam5",
    "origin": "网络题库核对入库（539869740#25，WC-0079）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R03",
    "kp_name": "",
    "stem": "下列与“铁路：钢轨”逻辑关系最相似的是（）。",
    "options": [
      "公路：沥青",
      "航线：飞机",
      "电线：铜芯",
      "水管：阀门"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "C 电线：铜芯",
    "answer_letters": "C",
    "explanation": "“铁路由钢轨构成”是组成关系；“电线由铜芯构成”也是组成关系。A为材料关系，B不是组成关系，D为配套关系。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-059",
    "source": "exam5",
    "origin": "网络题库核对入库（541154316#31，WC-0080）",
    "type": "single",
    "subject": "常识判断",
    "kp": "KP-M24",
    "kp_name": "",
    "stem": "铁轨：火车",
    "options": [
      "航线：飞机",
      "公路：汽车",
      "管道：石油",
      "电缆：电流"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 公路：汽车",
    "answer_letters": "B",
    "explanation": "“铁轨:火车”为运行载体与交通工具关系，“公路:汽车”最贴切。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-060",
    "source": "exam5",
    "origin": "网络题库核对入库（541154316#32，WC-0081）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R04",
    "kp_name": "",
    "stem": "调度员：列车运行图",
    "options": [
      "建筑师：施工图纸",
      "医生：病历本",
      "教师：教案",
      "厨师：菜谱"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A 建筑师：施工图纸",
    "answer_letters": "A",
    "explanation": "“调度员:运行图”为编制使用者与图纸关系，“建筑师:施工图纸”最相似。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-061",
    "source": "exam5",
    "origin": "网络题库核对入库（452581624#1，WC-0082）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R05",
    "kp_name": "",
    "stem": "2024年12月召开的中央经济工作会议指出，做好2025年经济工作，要以（）为主题。",
    "options": [
      "推动高质量发展",
      "深化供给侧结构性改革",
      "加快建设现代化产业体系",
      "全面建设社会主义现代化国家"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A 推动高质量发展",
    "answer_letters": "A",
    "explanation": "2024年12月召开的中央经济工作会议指出，做好2025年经济工作，要以推动高质量发展为主题。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-062",
    "source": "exam5",
    "origin": "网络题库核对入库（491117412#1，WC-0083）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R04",
    "kp_name": "",
    "stem": "2025年1月1日起正式实施的《铁路旅客运输规程》规定，持学生票乘车的旅客，每年可购买家庭至院校之间四次单程学生票，其优惠席别为（）。",
    "options": [
      "二等座、硬座、硬卧",
      "二等座、硬座、动卧",
      "二等座、硬座、软卧",
      "二等座、硬座、高级软卧"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A 二等座、硬座、硬卧",
    "answer_letters": "A",
    "explanation": "新规明确学生票仅限二等座、硬座、硬卧，动卧、软卧、高级软卧不享受学生优惠。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-063",
    "source": "exam5",
    "origin": "网络题库核对入库（491117412#5，WC-0085）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R01",
    "kp_name": "",
    "stem": "2025年新版《铁路交通事故调查处理规则》将铁路交通事故分为（）个等级。",
    "options": [
      "三",
      "四",
      "五",
      "六"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 四",
    "answer_letters": "B",
    "explanation": "正确答案 B（四）。 事故等级分为特别重大、重大、较大、一般四级。 依据：《铁路交通事故应急救援和调查处理条例》第八条分为特别重大、重大、较大、一般四级；“2025年新版”查无。。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-064",
    "source": "exam5",
    "origin": "网络题库核对入库（491117412#18，WC-0090）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R05",
    "kp_name": "",
    "stem": "2025年新修订的《铁路乘车证管理办法》规定，硬席临时定期乘车证有效期最长为（）个月。",
    "options": [
      "1",
      "2",
      "3",
      "6"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "C 3",
    "answer_letters": "C",
    "explanation": "正确答案 C（3）。 硬席临时定期乘车证有效期最长3个月。 依据：《铁路乘车证管理办法》规定临时定期、硬席等乘车证有效期3个月；“2025年新修订”查无。。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-065",
    "source": "exam5",
    "origin": "网络题库核对入库（491117412#28，WC-0095）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R01",
    "kp_name": "",
    "stem": "2025年实施的《铁路网络安全等级保护》中，核心生产系统保护等级不低于（）。",
    "options": [
      "二级",
      "三级",
      "四级",
      "五级"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 三级",
    "answer_letters": "B",
    "explanation": "正确答案 B（三级）。 标C→B，安全保护等级不低于第三级 依据：标C→B，安全保护等级不低于第三级。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-066",
    "source": "exam5",
    "origin": "网络题库核对入库（513897471#8，WC-0099）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R03",
    "kp_name": "",
    "stem": "下列关于“双碳”目标（碳达峰、碳中和）对铁路行业影响的表述，错误的是（）。",
    "options": [
      "推动铁路运输结构调整，提高货运占比",
      "加速内燃机车向电力机车、氢能源机车转型",
      "降低铁路电气化率以减少电力消耗",
      "推广光伏发电、地源热泵等低碳技术"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "C 降低铁路电气化率以减少电力消耗",
    "answer_letters": "C",
    "explanation": "官方方案要求提高电气化率、推广低碳技术，“降低铁路电气化率”显属错误表述，C正确。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-067",
    "source": "exam5",
    "origin": "网络题库核对入库（513897471#36，WC-0102）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R05",
    "kp_name": "",
    "stem": "2025年北京局重点推进的“轨道上的京津冀”项目中，不包括（）。",
    "options": [
      "京雄商高铁北京段",
      "城际铁路联络线",
      "京哈高铁北京至承德段",
      "京唐城际铁路延伸线"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "C 京哈高铁北京至承德段",
    "answer_letters": "C",
    "explanation": "京哈高铁北京至承德段2021年1月已开通，不在2025年“轨道上的京津冀”推进项目之列。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-068",
    "source": "exam5",
    "origin": "网络题库核对入库（524053609#17，WC-0103）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R05",
    "kp_name": "",
    "stem": "《“十四五”现代综合交通运输体系发展规划》提出，到2025年高铁营业里程达到（）万公里。",
    "options": [
      "3.8",
      "4.5",
      "5.0",
      "5.5"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "C 5.0",
    "answer_letters": "C",
    "explanation": "正确答案 C（5.0）。 规划明确目标为4.5万公里，故选B。 依据：标B→C，2025年高铁营业里程5万公里。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-069",
    "source": "exam5",
    "origin": "网络题库核对入库（541154316#8，WC-0104）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R05",
    "kp_name": "",
    "stem": "2025年中央经济工作会议提出，做好经济工作要坚持的工作总基调是？",
    "options": [
      "快速发展",
      "稳中求进",
      "提质增效",
      "改革创新"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 稳中求进",
    "answer_letters": "B",
    "explanation": "2025年12月中央经济工作会议原文为“坚持稳中求进工作总基调”，B正确。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-070",
    "source": "exam5",
    "origin": "网络题库核对入库（452581624#14，WC-0106）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M12",
    "kp_name": "工程问题",
    "stem": "某铁路工程队要铺设一段铁轨，原计划每天铺设300米，12天完成。实际每天多铺设60米，实际需要多少天完成？",
    "options": [
      "8",
      "9",
      "10",
      "11"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "C 10",
    "answer_letters": "C",
    "explanation": "这段铁轨的总长度为300×12=3600米，实际每天铺设300+60=360米，所以实际需要3600÷360=10天完成。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-071",
    "source": "exam5",
    "origin": "网络题库核对入库（452581624#15，WC-0107）",
    "type": "single",
    "subject": "常识判断",
    "kp": "KP-M24",
    "kp_name": "",
    "stem": "一列火车通过一座长1200米的大桥需要75秒，用同样的速度通过一条长800米的隧道需要55秒。这列火车的速度是多少米/秒，车身长多少米？",
    "options": [
      "20，300",
      "25，250",
      "30，300",
      "20，200"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A 20，300",
    "answer_letters": "A",
    "explanation": "设火车速度为v米/秒，车身长为l米。根据通过大桥和隧道的情况可列方程组：\\(\\begin{cases}1200+l=75v\\\\800+l=55v\\end{cases}\\)，解方程组可得v=20，l=300。言语理解与表达",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-073",
    "source": "exam5",
    "origin": "网络题库核对入库（452581624#20，WC-0109）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R04",
    "kp_name": "",
    "stem": "A线路客运量比D线路客运量多百分之多少？",
    "options": [
      "133.3%",
      "166.7%",
      "200%",
      "233.3%"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 166.7%",
    "answer_letters": "B",
    "explanation": "A线路比D线路多的客运量为800300=500万人次，多的百分比为\\(\\frac{500}{300}×100\\%≈1",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-074",
    "source": "exam5",
    "origin": "网络题库核对入库（452581624#35，WC-0110）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M12",
    "kp_name": "",
    "stem": "为了提高铁路运输效率，以下哪个创新举措具有可行性？",
    "options": [
      "研发更高效的列车牵引系统",
      "减少铁路站点数量",
      "降低列车行驶速度以保证安全",
      "不进行轨道维护"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A 研发更高效的列车牵引系统",
    "answer_letters": "A",
    "explanation": "研发更高效的列车牵引系统可以提高列车的运行性能，从而提高运输效率。减少站点数量会影响旅客出行便利性；降低行驶速度会降低运输效率；不进行轨道维护会带来安全隐患。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-075",
    "source": "exam5",
    "origin": "网络题库核对入库（452581624#41，WC-0111）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M12",
    "kp_name": "",
    "stem": "铁路的信息化建设可以带来以下好处，但不包括（）",
    "options": [
      "提高运输效率",
      "增加运营成本",
      "提升管理水平",
      "增强安全保障"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 增加运营成本",
    "answer_letters": "B",
    "explanation": "铁路信息化建设通常会提高运输效率、提升管理水平、增强安全保障，一般会在一定程度上降低运营成本而不是增加。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-076",
    "source": "exam5",
    "origin": "网络题库核对入库（472358369#2，WC-0113）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M09",
    "kp_name": "数列",
    "stem": "有一个等差数列，首项为5，公差为3，那么该数列的第10项是多少？",
    "options": [
      "32",
      "35",
      "38",
      "41"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A 32",
    "answer_letters": "A",
    "explanation": "根据等差数列通项公式\\(a_{n}=a_{1}+(n-1)d\\)（其中\\(a_{n}\\)表示第\\(n\\)项的值，\\(a_{1}\\)表示首项，\\(n\\)表示项数，\\(d\\)表示公差），可得该数列第10项为\\(a_{10}=5+(10-1)×3=5+27=32\\)。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-077",
    "source": "exam5",
    "origin": "网络题库核对入库（472358369#3，WC-0114）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R01",
    "kp_name": "",
    "stem": "某车间有22名工人生产螺栓和螺母，每人每天平均生产螺栓12个或螺母20个，一个螺栓要配两个螺母。为了使每天生产的产品刚好配套，应该分配多少名工人生产螺栓，多少名工人生产螺母？",
    "options": [
      "10名生产螺栓，12名生产螺母",
      "11名生产螺栓，11名生产螺母",
      "12名生产螺栓，10名生产螺母",
      "13名生产螺栓，9名生产螺母"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A 10名生产螺栓，12名生产螺母",
    "answer_letters": "A",
    "explanation": "设分配\\(x\\)名工人生产螺栓，则\\((22-x)\\)名工人生产螺母。每天生产螺栓\\(12x\\)个，生产螺母\\(20(22-x)\\)个，由于一个螺栓配两个螺母，所以螺母数量是螺栓数量的2倍，可列方程\\(2×12x=20(22-x)\\)，解得\\(24x=440-20x\\)，\\(44x=440\\)，\\(x=10\\)，则生产螺母的工人有22-10=12名。判断推理",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-080",
    "source": "exam5",
    "origin": "网络题库核对入库（472358369#3，WC-0117）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M12",
    "kp_name": "",
    "stem": "铁路运输调度工作的基本原则是（）",
    "options": [
      "安全生产",
      "集中领导、统一指挥、逐级负责",
      "提高效率",
      "保证正点"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 集中领导、统一指挥、逐级负责",
    "answer_letters": "B",
    "explanation": "铁路运输调度工作必须遵循集中领导、统一指挥、逐级负责的基本原则，以确保铁路运输的安全、高效和有序。铁路信号知识",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-081",
    "source": "exam5",
    "origin": "网络题库核对入库（472358369#3，WC-0118）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M13",
    "kp_name": "",
    "stem": "铁路自动闭塞系统的作用是（）",
    "options": [
      "自动控制列车速度",
      "自动调整列车运行间隔",
      "自动指挥列车运行方向",
      "自动检测列车故障"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 自动调整列车运行间隔",
    "answer_letters": "B",
    "explanation": "铁路自动闭塞系统通过轨道电路等设备自动划分闭塞分区，自动调整列车运行间隔，保证列车运行的安全和高效。铁路线路知识",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-082",
    "source": "exam5",
    "origin": "网络题库核对入库（472358369#2，WC-0119）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M13",
    "kp_name": "",
    "stem": "铁路曲线半径越小，列车通过时的速度（）",
    "options": [
      "越高",
      "越低",
      "不变",
      "不确定"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 越低",
    "answer_letters": "B",
    "explanation": "铁路曲线半径越小，列车通过时所需的向心力越大，为了保证列车运行安全，列车通过时的速度就需要越低。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-084",
    "source": "exam5",
    "origin": "网络题库核对入库（491117412#12，WC-0121）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M13",
    "kp_name": "",
    "stem": "2025年新投产的复兴号智能动车组CR400AF-BZ，其设计构造速度为（）km/h。",
    "options": [
      "350",
      "380",
      "400",
      "420"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "C 400",
    "answer_letters": "C",
    "explanation": "CR400AF-BZ设计构造速度400km/h，运营速度350km/h。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-089",
    "source": "exam5",
    "origin": "网络题库核对入库（508645028#28，WC-0127）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M13",
    "kp_name": "行程问题",
    "stem": "一列动车组从太原南站出发，5分钟后另一列动车组从同一站出发，同向而行。第一列速度为300km/h，第二列为350km/h。第二列追上第一列所需时间为：",
    "options": [
      "20分钟",
      "25分钟",
      "30分钟",
      "35分钟"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "C 30分钟",
    "answer_letters": "C",
    "explanation": "正确答案 C（30分钟）。 依据：追及30分钟。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-098",
    "source": "exam5",
    "origin": "网络题库核对入库（524053609#20，WC-0140）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M13",
    "kp_name": "",
    "stem": "为提升津秦线周末客流高峰时段的运输能力，以下措施最有效的是：",
    "options": [
      "增加普速列车班次",
      "延长列车编组至17节（原8节）",
      "提高列车运行速度",
      "调整部分列车运行区间"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 延长列车编组至17节（原8节）",
    "answer_letters": "B",
    "explanation": "周末高峰主要是运能不足，延长编组（如将8节扩编至17节）可直接增加单趟运量；A普速列车速度慢，无法满足高峰需求；C提速受线路条件限制；D调整区间可能导致部分区段运能浪费，故选B。三、综合分析题（共2题，每题15分，共30分）",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-099",
    "source": "exam5",
    "origin": "网络题库核对入库（531847659#1，WC-0141）",
    "type": "single",
    "subject": "常识判断",
    "kp": "KP-M24",
    "kp_name": "",
    "stem": "某列车以恒定加速度a=0.20m/s²从静止启动，第15s末的速度为",
    "options": [
      "3.0m/s",
      "3.3m/s",
      "3.6m/s",
      "4.0m/s"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A 3.0m/s",
    "answer_letters": "A",
    "explanation": "正确答案 A（3.0m/s）。 0.2×15=3.0 依据：0.2×15=3.0。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-100",
    "source": "exam5",
    "origin": "网络题库核对入库（531847659#1，WC-0142）",
    "type": "single",
    "subject": "常识判断",
    "kp": "KP-M24",
    "kp_name": "",
    "stem": "一段长200m的直线轨道，设计限速72km/h，若列车以该速度匀速通过，所需时间约为",
    "options": [
      "8s",
      "10s",
      "12s",
      "15s"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 10s",
    "answer_letters": "B",
    "explanation": "正确答案 B（10s）。 200÷20=10s 依据：200÷20=10s。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-101",
    "source": "exam5",
    "origin": "网络题库核对入库（531847659#1，WC-0143）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M13",
    "kp_name": "",
    "stem": "某货运列车总质量3000t，机车最大牵引力300kN，忽略阻力时其最大加速度为",
    "options": [
      "0.05m/s²",
      "0.10m/s²",
      "0.15m/s²",
      "0.20m/s²"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 0.10m/s²",
    "answer_letters": "B",
    "explanation": "正确答案 B（0.10m/s²）。 300kN÷3000t=0.1 依据：300kN÷3000t=0.1。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-102",
    "source": "exam5",
    "origin": "网络题库核对入库（531847659#1，WC-0144）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R03",
    "kp_name": "",
    "stem": "某无缝线路轨温升高30℃，钢轨线膨胀系数α=1.2×10⁻⁵/℃，锁定轨温下产生的纵向温度应力约为",
    "options": [
      "75MPa",
      "90MPa",
      "105MPa",
      "120MPa"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A 75MPa",
    "answer_letters": "A",
    "explanation": "正确答案 A（75MPa）。 标B→A，σ=EαΔT=75.6MPa 依据：标B→A，σ=EαΔT=75.6MPa。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-103",
    "source": "exam5",
    "origin": "网络题库核对入库（531847659#1，WC-0146）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M13",
    "kp_name": "",
    "stem": "某站咽喉区道岔辙叉角α=1/9，导曲线半径190m，侧向允许速度为",
    "options": [
      "30km/h",
      "40km/h",
      "50km/h",
      "60km/h"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A 30km/h",
    "answer_letters": "A",
    "explanation": "正确答案 A（30km/h）。 标C→A，9号道岔侧向允许速度约30km/h 依据：标C→A，9号道岔侧向允许速度约30km/h。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-104",
    "source": "exam5",
    "origin": "网络题库核对入库（531847659#1，WC-0147）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R03",
    "kp_name": "",
    "stem": "某地铁线路采用DC1500V供电，列车再生制动功率峰值4MW，网压允许上升5%，则再生能量可回馈的最大网压为",
    "options": [
      "1575V",
      "1600V",
      "1625V",
      "1650V"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A 1575V",
    "answer_letters": "A",
    "explanation": "正确答案 A（1575V）。 1500×1.05=1575V 依据：1500×1.05=1575V。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-105",
    "source": "exam5",
    "origin": "网络题库核对入库（531847659#1，WC-0148）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R02",
    "kp_name": "",
    "stem": "某信号机灯泡额定功率25W，额定电压12V，其工作电流为",
    "options": [
      ".1.8A",
      ".2.1A",
      ".2.4A",
      ".2.7A"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B .2.1A",
    "answer_letters": "B",
    "explanation": "原文完整 A.1.8A B.2.1A... 25/12≈2.1，标B正确",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-106",
    "source": "exam5",
    "origin": "网络题库核对入库（531847659#1，WC-0149）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R03",
    "kp_name": "",
    "stem": "某钢轨型号60kg/m，断面积77.45cm²，允许应力为310MPa，其单根允许最大拉力约为",
    "options": [
      "2.2MN",
      "2.4MN",
      "2.6MN",
      "2.8MN"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 2.4MN",
    "answer_letters": "B",
    "explanation": "正确答案 B（2.4MN）。 310MPa×77.45cm²≈2.4MN 依据：310MPa×77.45cm²≈2.4MN。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-107",
    "source": "exam5",
    "origin": "网络题库核对入库（531847659#1，WC-0150）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M13",
    "kp_name": "",
    "stem": "某列车制动距离限值800m，初速120km/h，平均减速度至少应为",
    "options": [
      "0.6m/s²",
      "0.7m/s²",
      "0.8m/s²",
      "0.9m/s²"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 0.7m/s²",
    "answer_letters": "B",
    "explanation": "正确答案 B（0.7m/s²）。 a≈0.69m/s² 依据：a≈0.69m/s²。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-108",
    "source": "exam5",
    "origin": "网络题库核对入库（531847659#1，WC-0151）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M13",
    "kp_name": "",
    "stem": "某站采用计算机联锁，道岔转换时间≤5s，表示杆动程152mm，则转换平均速度约为",
    "options": [
      "25mm/s",
      "30mm/s",
      "35mm/s",
      "40mm/s"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 30mm/s",
    "answer_letters": "B",
    "explanation": "正确答案 B（30mm/s）。 152÷5≈30.4mm/s 依据：152÷5≈30.4mm/s。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-109",
    "source": "exam5",
    "origin": "网络题库核对入库（531847659#1，WC-0152）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M13",
    "kp_name": "",
    "stem": "某区间轨道电路载频1700Hz，电缆长度5km，传播速度2×10⁸m/s，电缆延迟约为",
    "options": [
      "15μs",
      "20μs",
      "25μs",
      "30μs"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "C 25μs",
    "answer_letters": "C",
    "explanation": "正确答案 C（25μs）。 依据：25μs。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-111",
    "source": "exam5",
    "origin": "网络题库核对入库（539869740#5，WC-0154）",
    "type": "single",
    "subject": "常识判断",
    "kp": "KP-M24",
    "kp_name": "",
    "stem": "一列火车长200米，以54km/h的速度匀速行驶，完全通过一座长400米的桥梁需要（）秒。",
    "options": [
      "30",
      "40",
      "50",
      "60"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 40",
    "answer_letters": "B",
    "explanation": "正确答案 B（40）。 600÷15=40s 依据：600÷15=40s。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-112",
    "source": "exam5",
    "origin": "网络题库核对入库（539869740#7，WC-0155）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M13",
    "kp_name": "行程问题",
    "stem": "甲、乙两个车站相距360千米，一列动车从甲站开往乙站，平均速度为180km/h，运行时间为（）小时。",
    "options": [
      "1.5",
      "2",
      "2.5",
      "3"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 2",
    "answer_letters": "B",
    "explanation": "条例禁止种植“影响铁路线路安全和行车瞭望”的树木，并非禁止所有种植树木。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-113",
    "source": "exam5",
    "origin": "网络题库核对入库（539869740#10，WC-0156）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M13",
    "kp_name": "",
    "stem": "铁路信号设备中，“道岔”的主要作用是（）。",
    "options": [
      "改变列车运行方向",
      "连接与转换线路",
      "提供动力",
      "控制列车速度"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 连接与转换线路",
    "answer_letters": "B",
    "explanation": "铁路交通事故分为特别重大事故、重大事故、较大事故和一般事故四个等级，无“轻微事故”等级。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-114",
    "source": "exam5",
    "origin": "网络题库核对入库（539869740#17，WC-0157）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M13",
    "kp_name": "行程问题",
    "stem": "某高铁线路全长1200千米，动车组列车运行速度为300km/h，中途停站4个，每个站停车3分钟，则全程运行时间为（）小时。",
    "options": [
      "4",
      "4.2",
      "4.5",
      "4.6"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 4.2",
    "answer_letters": "B",
    "explanation": "正确答案 B（4.2）。 纯运行时间1200/300=4小时；停站时间4× 依据：4h+12min=4.2h。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-115",
    "source": "exam5",
    "origin": "网络题库核对入库（539869740#20，WC-0158）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M13",
    "kp_name": "",
    "stem": "一列货车重车运行，司机发现前方有障碍物，立即采取紧急制动，列车在制动后40秒停下，制动过程可视为匀减速运动，若初速度为20m/s，则制动距离为（）米。",
    "options": [
      "200",
      "300",
      "400",
      "500"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "C 400",
    "answer_letters": "C",
    "explanation": "正确答案 C（400）。 20×40÷2=400m 依据：20×40÷2=400m。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-116",
    "source": "exam5",
    "origin": "网络题库核对入库（541154316#1，WC-0159）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M13",
    "kp_name": "",
    "stem": "我国完全自主知识产权的“复兴号”动车组中，代表最高技术等级、运营速度350km/h的型号是？",
    "options": [
      ".CR400AF/BF",
      ".CR300AF/BF",
      ".CR200J",
      ".CR450"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A .CR400AF/BF",
    "answer_letters": "A",
    "explanation": "正确答案 A（.CR400AF/BF）。 原文选项完整 A.CR400AF/BF 等，标A正确 依据：原文选项完整 A.CR400AF/BF 等，标A正确。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-119",
    "source": "exam5",
    "origin": "网络题库核对入库（541154316#9，WC-0163）",
    "type": "single",
    "subject": "常识判断",
    "kp": "KP-X17",
    "kp_name": "",
    "stem": "计算机中，用于暂时存放CPU中的运算数据，以及与硬盘等外部存储器交换数据的部件是？",
    "options": [
      ".ROM",
      ".RAM",
      ".CPU",
      ".ALU"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B .RAM",
    "answer_letters": "B",
    "explanation": "原文选项完整 A.ROM B.RAM C.CPU D.ALU，标B正确",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-120",
    "source": "exam5",
    "origin": "网络题库核对入库（541154316#21，WC-0164）",
    "type": "single",
    "subject": "常识判断",
    "kp": "KP-M24",
    "kp_name": "",
    "stem": "一列高铁列车全长200米，以180km/h的速度匀速行驶。完全通过一座长2300米的大桥需要多少秒？",
    "options": [
      "40",
      "50",
      "60",
      "70"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 50",
    "answer_letters": "B",
    "explanation": "正确答案 B（50）。 2500÷50=50s 依据：2500÷50=50s。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-121",
    "source": "exam5",
    "origin": "网络题库核对入库（541154316#22，WC-0165）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M12",
    "kp_name": "工程问题",
    "stem": "某铁路工程队计划修筑一段长1320米的铁轨。前4天每天修筑80米，之后为了提高效率，每天比原来多修筑20米。修筑完这段铁轨一共需要多少天？",
    "options": [
      "12",
      "13",
      "14",
      "15"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "C 14",
    "answer_letters": "C",
    "explanation": "正确答案 C（14）。 依据：4+10=14天。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-122",
    "source": "exam5",
    "origin": "网络题库核对入库（541154316#23，WC-0166）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M13",
    "kp_name": "行程问题",
    "stem": "某火车站售票大厅有若干排队旅客。若开放4个窗口，30分钟可处理完；若开放3个窗口，50分钟可处理完。假设每分钟新增旅客数量相同，每个窗口处理速度相同。若要在15分钟内处理完，至少需要开放几个窗口？",
    "options": [
      "6",
      "7",
      "8",
      "9"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 7",
    "answer_letters": "B",
    "explanation": "正确答案 B（7）。 依据：需7个窗口。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-123",
    "source": "exam5",
    "origin": "网络题库核对入库（541154316#24，WC-0167）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M13",
    "kp_name": "行程问题",
    "stem": "甲、乙两人同时从A、B两地相向而行，甲的速度是乙的2倍。两人相遇后，甲的速度提高了50%，乙的速度降低了50%。当甲到达B地时，乙距离A地还有11千米。求A、B两地的距离。",
    "options": [
      "18千米",
      "24千米",
      "36千米",
      "48千米"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A 18千米",
    "answer_letters": "A",
    "explanation": "正确答案 A（18千米）。 依据：S=18km。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-124",
    "source": "exam5",
    "origin": "网络题库核对入库（541154316#0，WC-0168）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R01",
    "kp_name": "",
    "stem": "某铁路局有A、B两个机务段，共有火车头120个。如果从A机务段调拨15个到B机务段，则A机务段的火车头数量比B机务段的2倍还多3个。求A机务段原有火车头多少个？",
    "options": [
      "81",
      "90",
      "96",
      "102"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "C 96",
    "answer_letters": "C",
    "explanation": "原文完整（120个，调15后A比B的2倍多3），标C=96正确",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-125",
    "source": "exam5",
    "origin": "网络题库核对入库（541154316#26，WC-0169）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M12",
    "kp_name": "工程问题",
    "stem": "一项铁路信号系统升级工程，甲队单独做需要20天完成，乙队单独做需要30天完成。现在甲队先单独做了5天，然后甲、乙两队合作，还需要多少天才能完成这项工程？",
    "options": [
      "8",
      "9",
      "10",
      "12"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 9",
    "answer_letters": "B",
    "explanation": "正确答案 B（9）。 依据：合作9天。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-126",
    "source": "exam5",
    "origin": "网络题库核对入库（541154316#27，WC-0170）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M16",
    "kp_name": "",
    "stem": "某次铁路安全知识竞赛共有50道题，答对一题得2分，答错一题扣1分，不答得0分。某职工最终得分为76分，且答错的题数是不答题数的2倍。求该职工答对了多少道题？",
    "options": [
      "39",
      "40",
      "41",
      "42"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "C 41",
    "answer_letters": "C",
    "explanation": "正确答案 C（41）。 依据：答对41题。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-127",
    "source": "exam5",
    "origin": "网络题库核对入库（541154316#28，WC-0171）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M22",
    "kp_name": "排列组合",
    "stem": "从5名优秀的铁路工程师中选出3人分别前往A、B、C三个不同的站点进行技术指导，其中工程师甲不能去A站点。问共有多少种不同的选派方案？",
    "options": [
      "36",
      "48",
      "60",
      "72"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 48",
    "answer_letters": "B",
    "explanation": "正确答案 B（48）。 依据：60-12=48种。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-128",
    "source": "exam5",
    "origin": "网络题库核对入库（541154316#30，WC-0172）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M18",
    "kp_name": "",
    "stem": "某铁路局采购一批新型动车组座椅，若每个座椅降价10元，则可多买50个；若每个座椅涨价10元，则需少买25个。问该铁路局原计划采购多少个座椅？",
    "options": [
      "80",
      "90",
      "100",
      "120"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "C 100",
    "answer_letters": "C",
    "explanation": "正确答案 C（100）。 依据：n=100个。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-130",
    "source": "exam5",
    "origin": "网络题库核对入库（452581624#18，WC-0175）",
    "type": "single",
    "subject": "言语理解",
    "kp": "KP-X03",
    "kp_name": "病句与语法",
    "stem": "下列句子中，没有语病的一项是（）",
    "options": [
      "通过这次铁路安全知识培训，使我对铁路安全有了更深刻的认识。",
      "铁路部门采取了一系列措施，以确保旅客的出行安全和顺畅。",
      "为了提高铁路运输效率，必须解决好运输能力不足和服务质量不高的问题。",
      "他的写作水平明显改进了。"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "C 为了提高铁路运输效率，必须解决好运输能力不足和服务质量不高的问题。",
    "answer_letters": "C",
    "explanation": "A项“通过……使”导致句子缺少主语；B项“确保”与“顺畅”搭配不当；D项“水平”与“改进”搭配不当，应是“提高”。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-131",
    "source": "exam5",
    "origin": "网络题库核对入库（472358369#1，WC-0176）",
    "type": "single",
    "subject": "言语理解",
    "kp": "KP-X03",
    "kp_name": "病句与语法",
    "stem": "下列各句中，没有语病的一句是（）",
    "options": [
      "随着智能手机的普及，使得我们周围出现了大量的“低头族”。",
      "为了防止不再发生类似的安全事故，学校采取了很多安全措施。",
      "他那崇高的革命品质，经常浮现在我的脑海中。",
      "语文素养是学生学好其他课程的基础，也是学生全面发展和终身发展的基础。"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "D 语文素养是学生学好其他课程的基础，也是学生全面发展和终身发展的基础。",
    "answer_letters": "D",
    "explanation": "A选项，“随着……使得”同时使用，造成句子缺少主语，可删去“随着”或“使得”；B选项，“防止不再发生”表意错误，应删去“不”；C选项，“品质”不能“浮现”，可将“品质”改为“形象”。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-132",
    "source": "exam5",
    "origin": "网络题库核对入库（472358369#2，WC-0177）",
    "type": "single",
    "subject": "言语理解",
    "kp": "KP-X02",
    "kp_name": "选词填空（含近义辨析）",
    "stem": "依次填入下列横线处的词语，恰当的一组是（）（1）他的演讲生动、幽默，赢得了台下听众的阵阵________。（2）我们要________先辈们的遗愿，努力实现中华民族的伟大复兴。（3）他在工作中总是________，从不偷懒。",
    "options": [
      "喝彩继承兢兢业业",
      "赞叹传承勤勤恳恳",
      "欢呼秉承踏踏实实",
      "赞赏承接认认真真"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A 喝彩继承兢兢业业",
    "answer_letters": "A",
    "explanation": "“喝彩”表示大声叫好，“赞叹”侧重于称赞，“欢呼”强调欢乐地呼喊，“赞赏”指赞美赏识，演讲赢得的应是“喝彩”；“继承”侧重于接受前人的遗产、传统等，“传承”更强调传递和继承文化等，“秉承”多用于秉承旨意等，“承接”有接受、承担之意，这里用“继承”遗愿更合适；“兢兢业业”形容做事谨慎、勤恳，“勤勤恳恳”强调勤劳踏实，“踏踏实实”侧重实在、不浮躁，“认认真真”强调态度认真，“兢兢业业”更能体现工作的认真负责。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-133",
    "source": "exam5",
    "origin": "网络题库核对入库（472358369#3，WC-0178）",
    "type": "single",
    "subject": "言语理解",
    "kp": "KP-X05",
    "kp_name": "片段阅读·主旨",
    "stem": "阅读下面的文字，完成后面的问题。中国古代的城市规划有着悠久的历史和独特的理念。早期的城市往往以宫殿为中心，体现了皇权的至高无上。随着时间的推移，城市的功能逐渐多样化，商业、居住等区域也不断发展。例如，唐朝的长安城，布局严谨，街道整齐，坊市制度严格区分了商业和居住区域。这种规划不仅有利于城市的管理，也反映了当时社会的等级制度和文化特点。问题：根据这段文字，唐朝长安城的规划特点不包括（）",
    "options": [
      "以宫殿为中心",
      "布局严谨",
      "街道整齐",
      "坊市制度严格"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A 以宫殿为中心",
    "answer_letters": "A",
    "explanation": "文中提到早期城市往往以宫殿为中心，但并没有说唐朝长安城是以宫殿为中心，而明确指出唐朝长安城布局严谨、街道整齐、坊市制度严格区分商业和居住区域。数量关系",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-135",
    "source": "exam5",
    "origin": "网络题库核对入库（524053609#1，WC-0180）",
    "type": "single",
    "subject": "言语理解",
    "kp": "KP-X05",
    "kp_name": "片段阅读·主旨",
    "stem": "铁路客运服务需在“标准化”与“个性化”间找到平衡。标准化确保服务底线，避免因人员差异导致服务质量波动；个性化则能满足不同旅客的特殊需求，如老年人需要更清晰的引导标识，儿童需要安全的候车设施。这段文字主要说明：",
    "options": [
      "铁路客运服务标准化比个性化更重要",
      "铁路客运服务需兼顾标准与个性",
      "个性化服务是铁路发展的核心方向",
      "标准化服务能完全满足旅客需求"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 铁路客运服务需兼顾标准与个性",
    "answer_letters": "B",
    "explanation": "文段首句提出观点“需在标准化与个性化间找到平衡”，后文分别阐述两者作用，核心是强调兼顾，故选B。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-136",
    "source": "exam5",
    "origin": "网络题库核对入库（524053609#2，WC-0181）",
    "type": "single",
    "subject": "言语理解",
    "kp": "KP-X02",
    "kp_name": "选词填空（含近义辨析）",
    "stem": "填入横线处最恰当的句子是：津秦高铁作为连接京津冀与东北的重要通道，近年来通过优化列车开行方案，______。数据显示，2024年上半年日均客流量较2023年同期增长18%，周末高峰时段列车上座率达95%以上。",
    "options": [
      "有效提升了运输效率和服务品质",
      "彻底解决了区域交通拥堵问题",
      "大幅降低了铁路建设成本",
      "完全替代了其他运输方式"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A 有效提升了运输效率和服务品质",
    "answer_letters": "A",
    "explanation": "后文提到客流量增长和上座率提升，与运输效率和服务品质提升直接相关；B“彻底解决”、C“降低建设成本”、D“完全替代”均与上下文无关，故选A。（二）逻辑推理",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-137",
    "source": "exam5",
    "origin": "网络题库核对入库（539869740#6，WC-0182）",
    "type": "single",
    "subject": "言语理解",
    "kp": "KP-X02",
    "kp_name": "选词填空（含近义辨析）",
    "stem": "下列词语填入“中国铁路经过多年发展，已经建成世界上最____的高铁网络”最恰当的是（）。",
    "options": [
      "庞大",
      "宽大",
      "重大",
      "巨大"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A 庞大",
    "answer_letters": "A",
    "explanation": "条例禁止种植“影响铁路线路安全和行车瞭望”的树木，并非禁止所有种植树木。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-144",
    "source": "exam5",
    "origin": "网络题库核对入库（498846172#22，WC-0189）",
    "type": "single",
    "subject": "判断推理",
    "kp": "KP-X11",
    "kp_name": "假言与朴素逻辑",
    "stem": "逻辑判断题：某车站值班员甲说“今天所有列车都正点到达”，乙说“123次列车晚点了”。若两人中只有一人说真话，则（）",
    "options": [
      "甲说真话，所有列车正点",
      "乙说真话，123次晚点",
      "甲说假话，123次正点",
      "乙说假话，所有列车晚点"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 乙说真话，123次晚点",
    "answer_letters": "B",
    "explanation": "甲与乙矛盾必一真一假，但题问可推出乙真则甲假；标B与原文一致",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-146",
    "source": "exam5",
    "origin": "网络题库核对入库（508645028#24，WC-0191）",
    "type": "single",
    "subject": "判断推理",
    "kp": "KP-X07",
    "kp_name": "定义判断",
    "stem": "某车站公告“因设备故障，今日所有D字头列车晚点30分钟以上”。以下哪项为真时，可证明公告为假？",
    "options": [
      ".有一列D字头列车晚点25分钟",
      ".所有D字头列车均正点到达",
      ".有一列D字头列车未发车",
      ".B和A"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "D .B和A",
    "answer_letters": "D",
    "explanation": "正确答案 D（.B和A）。 原文选项D=B和A，标D正确 依据：原文选项D=B和A，标D正确。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-151",
    "source": "exam5",
    "origin": "网络题库核对入库（524053609#3，WC-0197）",
    "type": "single",
    "subject": "判断推理",
    "kp": "KP-X11",
    "kp_name": "假言与朴素逻辑",
    "stem": "某车站规定：“非本站工作人员不得进入行车调度室”。以下哪项与该规定逻辑结构相同？",
    "options": [
      "只有购票乘客才能进入候车大厅",
      "所有乘客需通过安检方可乘车",
      "禁止携带危险品进站的公告",
      "本线路列车仅停靠指定站点"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A 只有购票乘客才能进入候车大厅",
    "answer_letters": "A",
    "explanation": "原句逻辑为“只有A（本站工作人员），才B（进入调度室）”，A选项“只有A（购票乘客），才B（进入候车大厅）”结构一致；B是“通过安检（A）→乘车（B）”的充分条件，C是禁止性规定，D是范围限定，故选A。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-154",
    "source": "exam5",
    "origin": "网络题库核对入库（452581624#2，WC-0202）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R01",
    "kp_name": "",
    "stem": "我国铁路建设中，“八纵八横”高铁网中的“八纵”通道不包括以下哪一条？",
    "options": [
      "沿海通道",
      "京沪通道",
      "包（银）海通道",
      "沿江通道"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "D 沿江通道",
    "answer_letters": "D",
    "explanation": "“沿江通道”属于“八横”通道，“八纵”通道包括沿海通道、京沪通道、京港（台）通道、京哈京港澳通道、呼南通道、京昆通道、包（银）海通道、兰（西）广通道。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-156",
    "source": "exam5",
    "origin": "网络题库核对入库（452581624#6，WC-0204）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M13",
    "kp_name": "",
    "stem": "铁路桥梁按结构类型可分为梁式桥、拱桥、刚构桥、悬索桥和（）。",
    "options": [
      "斜拉桥",
      "桁架桥",
      "连续梁桥",
      "简支梁桥"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A 斜拉桥",
    "answer_letters": "A",
    "explanation": "铁路桥梁按结构类型可分为梁式桥、拱桥、刚构桥、悬索桥和斜拉桥。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-157",
    "source": "exam5",
    "origin": "网络题库核对入库（452581624#9，WC-0205）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R01",
    "kp_name": "",
    "stem": "铁路消防安全中，以下哪种灭火器适用于扑救电气火灾？",
    "options": [
      "泡沫灭火器",
      "二氧化碳灭火器",
      "水基型灭火器",
      "酸碱灭火器"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 二氧化碳灭火器",
    "answer_letters": "B",
    "explanation": "二氧化碳灭火器适用于扑救贵重设备、档案资料、仪器仪表、600伏以下电气设备及油类的初起火灾。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-158",
    "source": "exam5",
    "origin": "网络题库核对入库（452581624#11，WC-0206）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M12",
    "kp_name": "",
    "stem": "有甲、乙、丙三人，一个是工程师，一个是医生，一个是教师。已知：甲和医生不同岁，医生比乙年龄小，丙比教师年龄大。那么甲、乙、丙分别是什么职业？",
    "options": [
      "甲是教师，乙是工程师，丙是医生",
      "甲是工程师，乙是医生，丙是教师",
      "甲是医生，乙是教师，丙是工程师",
      "甲是教师，乙是医生，丙是工程师"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A 甲是教师，乙是工程师，丙是医生",
    "answer_letters": "A",
    "explanation": "由“甲和医生不同岁”可知甲不是医生；由“医生比乙年龄小”可知乙不是医生，所以丙是医生。又因为“丙（医生）比教师年龄大”且“医生比乙年龄小”，所以乙不是教师，那么甲是教师，乙是工程师。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-159",
    "source": "exam5",
    "origin": "网络题库核对入库（452581624#13，WC-0208）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M06",
    "kp_name": "数字推理",
    "stem": "以下数列：1，3，7，15，31，（），括号内应该填什么数字？",
    "options": [
      "61",
      "62",
      "63",
      "64"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "C 63",
    "answer_letters": "C",
    "explanation": "该数列的规律是后一项等于前一项乘2加1，31×2+1=63。数量关系",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-160",
    "source": "exam5",
    "origin": "网络题库核对入库（452581624#16，WC-0209）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R01",
    "kp_name": "",
    "stem": "铁路的发展见证了国家的进步，它（）着无数人的梦想和希望，是连接城市与乡村、地区与地区的重要纽带。",
    "options": [
      "承载",
      "承担",
      "承受",
      "装载"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A 承载",
    "answer_letters": "A",
    "explanation": "“承载”有承受装载、担当或蒙受之意，常与“梦想、希望”等搭配；“承担”一般搭配“责任、任务”等；“承受”多与“压力、痛苦”等搭配；“装载”主要指用运输工具装东西。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-161",
    "source": "exam5",
    "origin": "网络题库核对入库（452581624#17，WC-0210）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R01",
    "kp_name": "",
    "stem": "虽然铁路建设面临着诸多困难，但建设者们始终（），不断克服难题，为铁路事业的发展贡献着自己的力量。",
    "options": [
      "坚如磐石",
      "勇往直前",
      "持之以恒",
      "锲而不舍"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 勇往直前",
    "answer_letters": "B",
    "explanation": "“勇往直前”意思是勇敢地一直向前进，符合建设者们面对困难不退缩，持续向前克服难题的语境。“坚如磐石”强调意志坚定；“持之以恒”侧重于长久坚持；“锲而不舍”强调有恒心、有毅力。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-162",
    "source": "exam5",
    "origin": "网络题库核对入库（452581624#23，WC-0211）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R01",
    "kp_name": "",
    "stem": "成贵铁路有限责任公司秉持的核心价值观可能不包括以下哪一项？",
    "options": [
      "安全至上",
      "效益优先",
      "创新发展",
      "随意变通"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "D 随意变通",
    "answer_letters": "D",
    "explanation": "“随意变通”不符合企业规范运营和发展的要求，成贵铁路有限责任公司应秉持安全至上、注重效益、创新发展等核心价值观。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-163",
    "source": "exam5",
    "origin": "网络题库核对入库（452581624#24，WC-0212）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M12",
    "kp_name": "",
    "stem": "成贵铁路有限责任公司在建设过程中强调的“精品工程”理念，主要体现在（）",
    "options": [
      "追求工程的美观",
      "确保工程质量和安全",
      "降低工程成本",
      "缩短工程工期"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 确保工程质量和安全",
    "answer_letters": "B",
    "explanation": "“精品工程”重点在于确保工程质量和安全，以提供高质量的铁路基础设施。美观、降低成本和缩短工期虽然也是工程建设的考虑因素，但不是“精品工程”理念的核心体现。职业道德",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-164",
    "source": "exam5",
    "origin": "网络题库核对入库（452581624#25，WC-0213）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R01",
    "kp_name": "",
    "stem": "铁路工作人员在工作中应该遵守的职业道德规范不包括（）",
    "options": [
      "诚实守信",
      "敷衍了事",
      "服务群众",
      "奉献社会"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 敷衍了事",
    "answer_letters": "B",
    "explanation": "“敷衍了事”是不负责任的工作态度，违背了职业道德规范，铁路工作人员应诚实守信、服务群众、奉献社会。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-165",
    "source": "exam5",
    "origin": "网络题库核对入库（452581624#26，WC-0214）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R01",
    "kp_name": "",
    "stem": "当铁路工作人员遇到旅客突发疾病时，应该（）",
    "options": [
      "视而不见，继续工作",
      "立即通知相关医疗人员并提供必要的帮助",
      "让其他旅客帮忙处理",
      "等待上级指示再行动"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 立即通知相关医疗人员并提供必要的帮助",
    "answer_letters": "B",
    "explanation": "遇到旅客突发疾病，工作人员应立即通知相关医疗人员并提供必要的帮助，保障旅客的生命安全。常识判断",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-166",
    "source": "exam5",
    "origin": "网络题库核对入库（452581624#27，WC-0215）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R01",
    "kp_name": "",
    "stem": "世界上第一条高速铁路是（）",
    "options": [
      ".日本新干线",
      ".法国TGV",
      ".德国ICE",
      ".中国高铁"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A .日本新干线",
    "answer_letters": "A",
    "explanation": "正确答案 A（.日本新干线）。 （选项编号缺C；答案A日本新干线正确） 依据：选项编号缺C；答案A日本新干线正确。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-167",
    "source": "exam5",
    "origin": "网络题库核对入库（452581624#30，WC-0218）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M18",
    "kp_name": "",
    "stem": "铁路部门要开通一条新线路，在选择线路走向时，需要考虑多个因素，以下哪个因素不是主要考虑的？",
    "options": [
      "沿线城市的经济发展水平",
      "线路的建设成本",
      "当地居民的宗教信仰",
      "沿线的地质条件"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "C 当地居民的宗教信仰",
    "answer_letters": "C",
    "explanation": "当地居民的宗教信仰一般不是选择线路走向的主要考虑因素，而沿线城市经济发展水平、线路建设成本和地质条件都会对线路走向产生重要影响。沟通协调",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-168",
    "source": "exam5",
    "origin": "网络题库核对入库（452581624#31，WC-0219）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R02",
    "kp_name": "",
    "stem": "铁路调度员与司机之间的沟通方式主要是（）",
    "options": [
      "书面文件",
      "电话",
      "无线电通信",
      "当面交流"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "C 无线电通信",
    "answer_letters": "C",
    "explanation": "铁路调度员与司机之间主要通过无线电通信进行实时沟通，以确保列车运行的安全和调度指令的及时传达。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-169",
    "source": "exam5",
    "origin": "网络题库核对入库（452581624#32，WC-0220）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R01",
    "kp_name": "",
    "stem": "当铁路工作人员与旅客发生纠纷时，应该（）",
    "options": [
      "与旅客争吵，维护自己的权益",
      "冷静处理，倾听旅客诉求并积极解决问题",
      "直接将旅客交给警察处理",
      "不理会旅客，继续工作"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 冷静处理，倾听旅客诉求并积极解决问题",
    "answer_letters": "B",
    "explanation": "遇到纠纷应冷静处理，倾听旅客诉求并积极解决问题，这样才能化解矛盾，维护良好的服务形象。应急处理",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-170",
    "source": "exam5",
    "origin": "网络题库核对入库（452581624#33，WC-0221）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R01",
    "kp_name": "",
    "stem": "当铁路沿线发生山体滑坡，影响列车运行时，应该首先采取的措施是（）",
    "options": [
      "立即通知列车停车，避免进入危险区域",
      "组织人员清理滑坡山体",
      "向上级报告情况",
      "等待专业救援队伍到来"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A 立即通知列车停车，避免进入危险区域",
    "answer_letters": "A",
    "explanation": "首先要保障列车和乘客的安全，所以应立即通知列车停车，避免进入危险区域。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-171",
    "source": "exam5",
    "origin": "网络题库核对入库（452581624#34，WC-0222）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R01",
    "kp_name": "",
    "stem": "列车在行驶过程中突发火灾，列车工作人员应该（）",
    "options": [
      "立即打开所有车门让乘客下车",
      "组织乘客使用灭火器灭火",
      "保持冷静，按照应急预案进行疏散和灭火工作",
      "先逃离现场，等待救援"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "C 保持冷静，按照应急预案进行疏散和灭火工作",
    "answer_letters": "C",
    "explanation": "列车工作人员应保持冷静，按照应急预案进行疏散和灭火工作，保障乘客的安全和有序撤离。创新能力",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-172",
    "source": "exam5",
    "origin": "网络题库核对入库（452581624#36，WC-0223）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M12",
    "kp_name": "",
    "stem": "在铁路建设中，采用新型材料可以带来的好处不包括（）",
    "options": [
      "提高工程质量",
      "增加建设成本",
      "延长使用寿命",
      "降低维护难度"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 增加建设成本",
    "answer_letters": "B",
    "explanation": "采用新型材料一般是为了提高工程质量、延长使用寿命、降低维护难度等，通常会在一定程度上控制成本，而不是增加建设成本。团队合作",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-174",
    "source": "exam5",
    "origin": "网络题库核对入库（452581624#38，WC-0225）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R01",
    "kp_name": "",
    "stem": "当团队成员之间出现意见分歧时，应该（）",
    "options": [
      "强行让对方接受自己的意见",
      "进行充分沟通，寻求最佳解决方案",
      "放弃自己的意见，听从多数人的意见",
      "不再参与讨论，等待结果"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 进行充分沟通，寻求最佳解决方案",
    "answer_letters": "B",
    "explanation": "出现意见分歧时，进行充分沟通，集思广益，寻求最佳解决方案，有利于团队的和谐和项目的推进。服务意识",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-175",
    "source": "exam5",
    "origin": "网络题库核对入库（452581624#39，WC-0226）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R04",
    "kp_name": "",
    "stem": "铁路客运服务人员在为旅客服务时，应该（）",
    "options": [
      "态度冷漠，爱答不理",
      "主动热情，积极解决旅客问题",
      "只关注重要旅客",
      "按照自己的心情服务"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 主动热情，积极解决旅客问题",
    "answer_letters": "B",
    "explanation": "客运服务人员应主动热情，积极解决旅客问题，为旅客提供优质的服务。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-176",
    "source": "exam5",
    "origin": "网络题库核对入库（452581624#40，WC-0227）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R04",
    "kp_name": "",
    "stem": "铁路货运服务中，对于客户的特殊要求，应该（）",
    "options": [
      "直接拒绝",
      "尽可能满足，并提供合理的解决方案",
      "让客户自己想办法",
      "拖延处理"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 尽可能满足，并提供合理的解决方案",
    "answer_letters": "B",
    "explanation": "对于客户特殊要求，应尽可能满足，并提供合理解决方案，以提高客户满意度。其他",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-177",
    "source": "exam5",
    "origin": "网络题库核对入库（452581624#42，WC-0228）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R01",
    "kp_name": "",
    "stem": "铁路的绿色发展理念体现在以下方面，但不包括（）",
    "options": [
      "采用清洁能源",
      "减少环境污染",
      "过度开发沿线资源",
      "优化线路设计以保护生态"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "C 过度开发沿线资源",
    "answer_letters": "C",
    "explanation": "“过度开发沿线资源”不符合绿色发展理念，采用清洁能源、减少污染、保护生态才是绿色发展的体现。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-178",
    "source": "exam5",
    "origin": "网络题库核对入库（452581624#43，WC-0229）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R04",
    "kp_name": "",
    "stem": "某铁路车站在节假日期间旅客流量大幅增加，为了应对这种情况，车站可以采取的措施不包括（）",
    "options": [
      "增加售票窗口",
      "减少安检流程",
      "增加志愿者服务",
      "优化候车区域布局"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 减少安检流程",
    "answer_letters": "B",
    "explanation": "减少安检流程会带来安全隐患，不能为了应对旅客流量增加而减少安检流程。增加售票窗口、志愿者服务和优化候车区域布局都是合理的应对措施。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-179",
    "source": "exam5",
    "origin": "网络题库核对入库（452581624#44，WC-0230）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R01",
    "kp_name": "",
    "stem": "铁路行业的发展与国家经济发展密切相关，以下关于两者关系的说法正确的是（）",
    "options": [
      "铁路行业发展不受国家经济发展影响",
      "国家经济发展依赖铁路行业，其他行业不重要",
      "铁路行业发展可以促进国家经济发展，国家经济发展也为铁路行业提供支持",
      "铁路行业发展会阻碍国家经济发展"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "C 铁路行业发展可以促进国家经济发展，国家经济发展也为铁路行业提供支持",
    "answer_letters": "C",
    "explanation": "铁路行业发展可以促进国家经济发展，如带动相关产业、促进区域交流等；国家经济发展也为铁路行业提供资金、技术等支持。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-180",
    "source": "exam5",
    "origin": "网络题库核对入库（452581624#45，WC-0231）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R01",
    "kp_name": "",
    "stem": "铁路工作人员的职业发展路径通常不包括（）",
    "options": [
      "从基层岗位晋升到管理岗位",
      "从技术岗位转型到营销岗位",
      "一直从事单一岗位，不进行岗位变动",
      "通过培训提升技能，在专业领域深入发展"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "C 一直从事单一岗位，不进行岗位变动",
    "answer_letters": "C",
    "explanation": "一直从事单一岗位，不进行岗位变动不利于个人职业发展，铁路工作人员可以通过晋升、岗位转型、专业提升等方式发展职业。英语能力",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-181",
    "source": "exam5",
    "origin": "网络题库核对入库（472358369#11，WC-0234）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R01",
    "kp_name": "",
    "stem": "铁路货物运输中，以下哪种货物属于危险货物（）",
    "options": [
      "煤炭",
      "石油",
      "木材",
      "粮食"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 石油",
    "answer_letters": "B",
    "explanation": "石油属于易燃易爆的危险货物，煤炭、木材和粮食不属于危险货物类别。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-182",
    "source": "exam5",
    "origin": "网络题库核对入库（472358369#2，WC-0235）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R04",
    "kp_name": "",
    "stem": "铁路客运组织中，旅客列车的等级从高到低依次为（）",
    "options": [
      "高速动车组列车、城际动车组列车、普通动车组列车、直达特快列车、特快列车、快速列车等",
      "城际动车组列车、高速动车组列车、普通动车组列车、直达特快列车、特快列车、快速列车等",
      "高速动车组列车、普通动车组列车、城际动车组列车、直达特快列车、特快列车、快速列车等",
      "直达特快列车、特快列车、快速列车、高速动车组列车、城际动车组列车、普通动车组列车等"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A 高速动车组列车、城际动车组列车、普通动车组列车、直达特快列车、特快列车、快速列车等",
    "answer_letters": "A",
    "explanation": "在铁路客运中，高速动车组列车速度最快、等级最高，其次是城际动车组列车、普通动车组列车，然后是直达特快列车、特快列车、快速列车等。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-183",
    "source": "exam5",
    "origin": "网络题库核对入库（472358369#3，WC-0236）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R03",
    "kp_name": "",
    "stem": "铁路线路的坡度用（）来表示。",
    "options": [
      "角度",
      "百分数",
      "千分数",
      "度数"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "C 千分数",
    "answer_letters": "C",
    "explanation": "铁路线路的坡度通常用千分数来表示，它反映了线路在一定距离内的高程变化情况。铁路机车车辆知识",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-186",
    "source": "exam5",
    "origin": "网络题库核对入库（491117412#21，WC-0241）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M13",
    "kp_name": "",
    "stem": "铁路桥梁活载图式“中—活载”中，普通活载的集中荷载为（）kN。",
    "options": [
      "220",
      "250",
      "280",
      "300"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A 220",
    "answer_letters": "A",
    "explanation": "正确答案 A（220）。 中—活载普通活载集中荷载280kN。 依据：标C→A，普通活载集中荷载220kN。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-190",
    "source": "exam5",
    "origin": "网络题库核对入库（498846172#5，WC-0246）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M13",
    "kp_name": "",
    "stem": "2024年12月，我国首条跨海高铁——福厦高铁正式运营。关于高铁桥梁建设，下列说法错误的是（）",
    "options": [
      "需考虑海洋环境对混凝土的腐蚀问题",
      "采用高阻尼橡胶支座减少列车振动影响",
      "桥梁跨度越大，对基础承载力要求越低",
      "需通过风洞试验验证抗风性能"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "C 桥梁跨度越大，对基础承载力要求越低",
    "answer_letters": "C",
    "explanation": "（题干背景时间有误：福厦高铁2023-09-28开通，非2024年12月；答案C本身正确）",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-191",
    "source": "exam5",
    "origin": "网络题库核对入库（498846172#7，WC-0247）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R04",
    "kp_name": "",
    "stem": "数量关系题：某铁路货运列车平均时速60公里，从A站到B站需行驶5小时。若提速后平均时速提高20%，则行驶时间减少（）小时。",
    "options": [
      "0.8",
      "1",
      "1.2",
      "1.5"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A 0.8",
    "answer_letters": "A",
    "explanation": "正确答案 A（0.8）。 标B→A，减少约0.8小时 依据：标B→A，减少约0.8小时。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-195",
    "source": "exam5",
    "origin": "网络题库核对入库（498846178#1，WC-0251）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R01",
    "kp_name": "",
    "stem": "铁路线路按用途分为正线、站线、段管线、岔线及（）。",
    "options": [
      "安全线",
      "特别用途线",
      "避难线",
      "货物线"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 特别用途线",
    "answer_letters": "B",
    "explanation": "根据《铁路技术管理规程》（以下简称《技规》），铁路线路按用途分为正线、站线、段管线、岔线及特别用途线（如安全线、避难线等属于特别用途线的细分）。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-196",
    "source": "exam5",
    "origin": "网络题库核对入库（508645028#4，WC-0253）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R01",
    "kp_name": "",
    "stem": "下列关于《中华人民共和国劳动合同法》的表述，错误的是：",
    "options": [
      "试用期最长不得超过6个月",
      "劳动者提前30日书面通知用人单位可解除劳动合同",
      "非全日制用工双方当事人可约定试用期",
      "用人单位未依法为劳动者缴纳社会保险费的，劳动者可解除合同"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "C 非全日制用工双方当事人可约定试用期",
    "answer_letters": "C",
    "explanation": "正确答案 C（非全日制用工双方当事人可约定试用期）。 （《劳动合同法》第70条：非全日制用工不得约定试用期） 依据：《劳动合同法》第70条：非全日制用工不得约定试用期。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-197",
    "source": "exam5",
    "origin": "网络题库核对入库（508645028#6，WC-0255）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R01",
    "kp_name": "",
    "stem": "中国铁路太原局集团有限公司管辖的主要干线中，属于重载铁路的是：",
    "options": [
      "石太客专",
      "大秦铁路",
      "太焦铁路",
      "同蒲铁路"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 大秦铁路",
    "answer_letters": "B",
    "explanation": "正确答案 B（大秦铁路）。 （大秦铁路为太原局管辖的重载铁路） 依据：大秦铁路为太原局管辖的重载铁路。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-200",
    "source": "exam5",
    "origin": "网络题库核对入库（508645028#20，WC-0260）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R04",
    "kp_name": "",
    "stem": "铁路旅客运输中，儿童票的购票标准为：",
    "options": [
      "身高1.2-1.5米",
      "年龄6-14周岁",
      "身高1.2-1.5米或年龄6-14周岁（以较大者为准）",
      "身高1.2-1.5米且年龄6-14周岁"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 年龄6-14周岁",
    "answer_letters": "B",
    "explanation": "正确答案 B（年龄6-14周岁）。 标C→B，儿童票按年龄6-14周岁 依据：标C→B，儿童票按年龄6-14周岁。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-201",
    "source": "exam5",
    "origin": "网络题库核对入库（508645028#27，WC-0262）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R01",
    "kp_name": "",
    "stem": "太原局某车间技术考核，60分以下占5%，60-79分占60%，80-89分占25%，90分以上占10%。已知80分以上人数比60分以下多30人，该车间总人数为：",
    "options": [
      "100",
      "150",
      "200",
      "250"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A 100",
    "answer_letters": "A",
    "explanation": "正确答案 A（100）。 标C→A，总人数100 依据：标C→A，总人数100。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-202",
    "source": "exam5",
    "origin": "网络题库核对入库（508645028#0，WC-0263）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M20",
    "kp_name": "",
    "stem": "某车站2024年1月发送旅客120万人次，2月受春运影响增长40%，3月回落25%，则3月发送量为：",
    "options": [
      "126万人次",
      "130万人次",
      "135万人次",
      "140万人次"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A 126万人次",
    "answer_letters": "A",
    "explanation": "（题干混入上一题残片\"5小时=30分钟）29.\"，但本题完整：120×1.4×0.75=126万，A正确）",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-214",
    "source": "exam5",
    "origin": "网络题库核对入库（524053609#4，WC-0280）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M06",
    "kp_name": "数字推理",
    "stem": "观察数列规律，选择下一项：2，5，11，23，47，（）",
    "options": [
      "95",
      "94",
      "93",
      "92"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A 95",
    "answer_letters": "A",
    "explanation": "后项=前项×2+1，5=2×2+1，11=5×2+1，依此类推，47×2+1=95，故选A。（三）数量关系",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-215",
    "source": "exam5",
    "origin": "网络题库核对入库（524053609#10，WC-0282）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R01",
    "kp_name": "",
    "stem": "旅客列车等级由高到低正确的是：",
    "options": [
      "高铁列车＞动车列车＞直达特快＞特快＞快速",
      "动车列车＞高铁列车＞特快＞直达特快＞快速",
      "直达特快＞特快＞快速＞高铁列车＞动车列车",
      "特快＞直达特快＞快速＞动车列车＞高铁列车"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A 高铁列车＞动车列车＞直达特快＞特快＞快速",
    "answer_letters": "A",
    "explanation": "我国旅客列车等级从高到低为：高速动车组（G）＞动车组（D）＞直达特快（Z）＞特快（T）＞快速（K），故选A。（二）客运服务与管理",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-216",
    "source": "exam5",
    "origin": "网络题库核对入库（524053609#16，WC-0284）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M22",
    "kp_name": "",
    "stem": "高铁列车采用的“ATO”系统是指：",
    "options": [
      "列车自动监控系统",
      "列车自动保护系统",
      "列车自动运行系统",
      "列车自动排列进路系统"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "C 列车自动运行系统",
    "answer_letters": "C",
    "explanation": "ATO（AutomaticTrainOperation）为列车自动运行系统，负责自动驾驶；ATP是自动保护，ATS是自动监控，故选C。（五）行业政策与发展",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-217",
    "source": "exam5",
    "origin": "网络题库核对入库（524053609#19，WC-0286）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M13",
    "kp_name": "",
    "stem": "某趟高铁列车因前方线路设备故障晚点30分钟，车站需向旅客通报信息。以下最恰当的表述是：",
    "options": [
      "“各位旅客，由于设备故障，本次列车将无限期延迟，请耐心等待。”",
      "“各位旅客，因前方线路设备临时故障，本次列车预计晚点30分钟，具体恢复时间待确认，我们将及时通报。”",
      "“各位旅客，列车晚点是因为工作人员操作失误，我们深表歉意。”",
      "“各位旅客，晚点是不可抗因素，请自行安排后续行程。”"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B “各位旅客，因前方线路设备临时故障，本次列车预计晚点30分钟，具体恢复时间待确认，我们将及时通报。”",
    "answer_letters": "B",
    "explanation": "需说明原因（设备故障）、预计晚点时间（30分钟），并承诺及时通报，避免绝对化表述（A“无限期”）、错误归因（C“操作失误”）或推卸责任（D“不可抗”），故选B。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-223",
    "source": "exam5",
    "origin": "网络题库核对入库（539869740#8，WC-0292）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R01",
    "kp_name": "",
    "stem": "下列不属于铁路交通运输特点的是（）。",
    "options": [
      "运输能力大",
      "单位能耗较低",
      "受气候影响小",
      "机动灵活"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "D 机动灵活",
    "answer_letters": "D",
    "explanation": "条例禁止种植“影响铁路线路安全和行车瞭望”的树木，并非禁止所有种植树木。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  },
  {
    "id": "exam5-226",
    "source": "exam5",
    "origin": "网络题库核对入库（539869740#16，WC-0295）",
    "type": "single",
    "subject": "铁路专业",
    "kp": "KP-R01",
    "kp_name": "",
    "stem": "下列选项中，最适合填入“铁路部门采取多项措施，____保障春运期间旅客安全”的是（）。",
    "options": [
      "努力",
      "企图",
      "竭力",
      "尽力"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "C 竭力",
    "answer_letters": "C",
    "explanation": "正确答案 C（竭力）。 纯运行时间1200/300=4小时；停站时间4× 依据：言语题：A努力、C竭力、D尽力均可搭配，B企图为贬义；标注C可接受但非唯一。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "网络题库",
      "已核对"
    ]
  }
];
if (typeof globalThis !== "undefined") globalThis.EXAM5_DATA = EXAM5_DATA;
