/* 2026-11-28 迁移：只保留真题知识点（题库改为 exam1+exam2+exam4 共 800 题），weight 重新归一化 */
const KP_DATA = [
  {
    "code": "KP-M01",
    "name": "整数与分数运算",
    "domain": "数学类",
    "subject": "数学基础",
    "weight": 0.010519,
    "target_count": 12,
    "prereq": [],
    "scope": "整数、分数、小数、百分数的四则运算与互化，比与比例的基本计算；不涉及方程、函数与几何证明。",
    "anchors": [],
    "teaching_priority": "high",
    "note": "基础中的基础；真题无 primary 锚题，靠题库补。",
    "question_count": 10,
    "anchor_ids": [],
    "teach_ready": true
  },
  {
    "code": "KP-M03",
    "name": "函数与图象",
    "domain": "数学类",
    "subject": "数学基础",
    "weight": 0.012051,
    "target_count": 11,
    "prereq": [
      "KP-M01",
      "KP-M02"
    ],
    "scope": "函数概念、定义域/值域、奇偶性、一次/二次/指数/对数函数的图象与性质；不涉及导数与极限计算。",
    "anchors": [
      "exam2-001"
    ],
    "teaching_priority": "high",
    "note": "exam2-001 考奇函数性质。",
    "question_count": 1,
    "anchor_ids": [
      "exam2-001"
    ],
    "teach_ready": true
  },
  {
    "code": "KP-M04",
    "name": "极限与导数",
    "domain": "数学类",
    "subject": "数学基础",
    "weight": 0.022569,
    "target_count": 11,
    "prereq": [
      "KP-M03",
      "KP-M11"
    ],
    "scope": "数列与函数的简单极限、无穷等比求和、导数基本公式与单调性；不涉及积分与复杂级数。",
    "anchors": [
      "exam1-001",
      "exam1-002",
      "exam2-002"
    ],
    "teaching_priority": "high",
    "note": "两套真题 3 题（exam1-001/002、exam2-002）。",
    "question_count": 3,
    "anchor_ids": [
      "exam1-001",
      "exam1-002",
      "exam2-002"
    ],
    "teach_ready": true
  },
  {
    "code": "KP-M05",
    "name": "几何基础",
    "domain": "数学类",
    "subject": "数学基础",
    "weight": 0.0096,
    "target_count": 12,
    "prereq": [
      "KP-M01"
    ],
    "scope": "平面图形（三角形、圆、相似、面积）与立体图形（体积、表面积）的基本计算；截面、展开图、三视图归 KP-X13。",
    "anchors": [],
    "teaching_priority": "high",
    "note": "立体截面/展开/三视图统一归 X13，避免与 T06 题库重复。",
    "question_count": 9,
    "anchor_ids": [],
    "teach_ready": true
  },
  {
    "code": "KP-M06",
    "name": "数字推理",
    "domain": "数学类",
    "subject": "数量关系",
    "weight": 0.080474,
    "target_count": 12,
    "prereq": [
      "KP-M01"
    ],
    "scope": "纯数字数列的差分、倍数、幂次、组合规律；数阵/图形填数归 KP-M07，应用题中的数列归 KP-M08–M11。",
    "anchors": [
      "exam1-024",
      "exam1-026",
      "exam2-027"
    ],
    "teaching_priority": "high",
    "note": "真题 3 题（exam1-024/026、exam2-027）。",
    "question_count": 3,
    "anchor_ids": [
      "exam1-024",
      "exam1-026",
      "exam2-027"
    ],
    "teach_ready": true
  },
  {
    "code": "KP-M07",
    "name": "数阵规律",
    "domain": "数学类",
    "subject": "数量关系",
    "weight": 0.021446,
    "target_count": 11,
    "prereq": [
      "KP-M06"
    ],
    "scope": "三角形、九宫格、行列数阵中数字的和差倍比规律；不含图形推理中的图形规律。",
    "anchors": [
      "exam1-025",
      "exam1-027",
      "exam1-029"
    ],
    "teaching_priority": "high",
    "note": "真题 3 题（exam1-025/027/029）。",
    "question_count": 23,
    "anchor_ids": [
      "exam1-025",
      "exam1-027",
      "exam1-029"
    ],
    "teach_ready": true
  },
  {
    "code": "KP-M09",
    "name": "等比数列",
    "domain": "数学类",
    "subject": "数量关系",
    "weight": 0.011029,
    "target_count": 10,
    "prereq": [
      "KP-M08"
    ],
    "scope": "等比数列通项、公比、前 n 项和及简单构造；不含无穷级数极限（KP-M04）。",
    "anchors": [
      "exam1-034"
    ],
    "teaching_priority": "medium",
    "note": "exam1-034 考等比构造。",
    "question_count": 1,
    "anchor_ids": [
      "exam1-034"
    ],
    "teach_ready": true
  },
  {
    "code": "KP-M10",
    "name": "递推数列",
    "domain": "数学类",
    "subject": "数量关系",
    "weight": 0.011029,
    "target_count": 10,
    "prereq": [
      "KP-M08"
    ],
    "scope": "由前项递推式求后续项、构造新数列；不含等差/等比标准公式的直接套用（KP-M08/M09）。",
    "anchors": [
      "exam2-032"
    ],
    "teaching_priority": "high",
    "note": "exam1-024 为 secondary，exam2-032 为 primary。",
    "question_count": 1,
    "anchor_ids": [
      "exam2-032"
    ],
    "teach_ready": true
  },
  {
    "code": "KP-M11",
    "name": "数列求和",
    "domain": "数学类",
    "subject": "数量关系",
    "weight": 0.011029,
    "target_count": 10,
    "prereq": [
      "KP-M08"
    ],
    "scope": "分组、裂项、错位相减、奇偶项求和；不含极限（KP-M04）。",
    "anchors": [
      "exam1-033"
    ],
    "teaching_priority": "high",
    "note": "exam1-033 为交错数列求和。",
    "question_count": 1,
    "anchor_ids": [
      "exam1-033"
    ],
    "teach_ready": true
  },
  {
    "code": "KP-M12",
    "name": "工程问题",
    "domain": "数学类",
    "subject": "数量关系",
    "weight": 0.013174,
    "target_count": 12,
    "prereq": [
      "KP-M01",
      "KP-M02"
    ],
    "scope": "工作量=效率×时间、合作/轮流/中途离开；不含行程与利润问题。",
    "anchors": [],
    "teaching_priority": "high",
    "note": "真题无锚题；T04 题库安排 7 题。",
    "question_count": 12,
    "anchor_ids": [],
    "teach_ready": true
  },
  {
    "code": "KP-M13",
    "name": "行程问题",
    "domain": "数学类",
    "subject": "数量关系",
    "weight": 0.024612,
    "target_count": 13,
    "prereq": [
      "KP-M01",
      "KP-M02"
    ],
    "scope": "相遇、追及、环形跑道、火车过桥/错车、平均速度；流水行船归 KP-M14。",
    "anchors": [
      "exam1-037",
      "exam2-013",
      "exam2-034"
    ],
    "teaching_priority": "high",
    "note": "真题 3 题（exam1-037、exam2-013/034）。",
    "question_count": 26,
    "anchor_ids": [
      "exam1-037",
      "exam2-013",
      "exam2-034"
    ],
    "teach_ready": true
  },
  {
    "code": "KP-M14",
    "name": "流水行船",
    "domain": "数学类",
    "subject": "数量关系",
    "weight": 0.012051,
    "target_count": 11,
    "prereq": [
      "KP-M13"
    ],
    "scope": "顺水/逆水速度、船速与水速关系、往返时间；不含静水行程（KP-M13）。",
    "anchors": [
      "exam2-035"
    ],
    "teaching_priority": "medium",
    "note": "exam2-035 为流水行船。",
    "question_count": 12,
    "anchor_ids": [
      "exam2-035"
    ],
    "teach_ready": true
  },
  {
    "code": "KP-M15",
    "name": "鸡兔同笼",
    "domain": "数学类",
    "subject": "数量关系",
    "weight": 0.017872,
    "target_count": 11,
    "prereq": [
      "KP-M02"
    ],
    "scope": "两种对象按两个总量列方程/假设法，含得失分、不定方程整数解；不含三对象以上的复杂方程。",
    "anchors": [
      "exam1-013",
      "exam2-037"
    ],
    "teaching_priority": "high",
    "note": "真题 2 题（exam1-013、exam2-037）。",
    "question_count": 2,
    "anchor_ids": [
      "exam1-013",
      "exam2-037"
    ],
    "teach_ready": true
  },
  {
    "code": "KP-M16",
    "name": "和差倍与盈亏",
    "domain": "数学类",
    "subject": "数量关系",
    "weight": 0.013174,
    "target_count": 11,
    "prereq": [
      "KP-M02"
    ],
    "scope": "和差倍、盈亏、分配差额、两人年龄差等经典应用题；不含利润折扣（KP-M18）。",
    "anchors": [
      "exam1-032"
    ],
    "teaching_priority": "medium",
    "note": "旧应用的“盈亏”与“和差倍”合并；exam1-032 为锚题。",
    "question_count": 13,
    "anchor_ids": [
      "exam1-032"
    ],
    "teach_ready": true
  },
  {
    "code": "KP-M17",
    "name": "容斥原理",
    "domain": "数学类",
    "subject": "数量关系",
    "weight": 0.016748,
    "target_count": 11,
    "prereq": [
      "KP-M01"
    ],
    "scope": "两集合/三集合容斥、至少/至多、都不满足；不含概率加法公式（KP-M23）。",
    "anchors": [
      "exam1-010",
      "exam2-011"
    ],
    "teaching_priority": "medium",
    "note": "真题 2 题（exam1-010、exam2-011）。",
    "question_count": 18,
    "anchor_ids": [
      "exam1-010",
      "exam2-011"
    ],
    "teach_ready": true
  },
  {
    "code": "KP-M18",
    "name": "利润与折扣",
    "domain": "数学类",
    "subject": "数量关系",
    "weight": 0.018893,
    "target_count": 12,
    "prereq": [
      "KP-M01",
      "KP-M02"
    ],
    "scope": "成本、售价、利润、利润率、打折、损耗与总花费；不含增长率（KP-M20）。",
    "anchors": [
      "exam2-036",
      "exam2-038"
    ],
    "teaching_priority": "high",
    "note": "真题 2 题（exam2-036/038）。",
    "question_count": 20,
    "anchor_ids": [
      "exam2-036",
      "exam2-038"
    ],
    "teach_ready": true
  },
  {
    "code": "KP-M19",
    "name": "浓度问题",
    "domain": "数学类",
    "subject": "数量关系",
    "weight": 0.007455,
    "target_count": 11,
    "prereq": [
      "KP-M01",
      "KP-M20"
    ],
    "scope": "溶液浓度、加水/加盐/蒸发/混合；不含一般比例与增长率（KP-M20）。",
    "anchors": [],
    "teaching_priority": "medium",
    "note": "真题无锚题；T04 题库安排 5 题。",
    "question_count": 7,
    "anchor_ids": [],
    "teach_ready": true
  },
  {
    "code": "KP-M20",
    "name": "比例与增长率",
    "domain": "数学类",
    "subject": "数量关系",
    "weight": 0.018893,
    "target_count": 12,
    "prereq": [
      "KP-M01"
    ],
    "scope": "比例分配、归一、增长率/下降率、基期现期；不含利润折扣（KP-M18）与浓度（KP-M19）。",
    "anchors": [
      "exam1-038",
      "exam2-033"
    ],
    "teaching_priority": "high",
    "note": "真题 2 题（exam1-038、exam2-033）；资料分析的前置。",
    "question_count": 20,
    "anchor_ids": [
      "exam1-038",
      "exam2-033"
    ],
    "teach_ready": true
  },
  {
    "code": "KP-M21",
    "name": "日期与年龄",
    "domain": "数学类",
    "subject": "数量关系",
    "weight": 0.011029,
    "target_count": 10,
    "prereq": [
      "KP-M02"
    ],
    "scope": "星期/日期推算、月份天数、年龄差与倍数；不含一般和差倍（KP-M16）。",
    "anchors": [
      "exam1-031"
    ],
    "teaching_priority": "medium",
    "note": "exam1-031 考日期推算。",
    "question_count": 11,
    "anchor_ids": [
      "exam1-031"
    ],
    "teach_ready": true
  },
  {
    "code": "KP-M22",
    "name": "排列组合",
    "domain": "数学类",
    "subject": "数量关系",
    "weight": 0.008476,
    "target_count": 11,
    "prereq": [
      "KP-M01"
    ],
    "scope": "加法/乘法原理、排列组合、捆绑/插空、限制条件计数；不含概率计算（KP-M23）。",
    "anchors": [],
    "teaching_priority": "medium",
    "note": "真题无锚题；T04 题库安排 6 题。",
    "question_count": 8,
    "anchor_ids": [],
    "teach_ready": true
  },
  {
    "code": "KP-M23",
    "name": "概率与统计",
    "domain": "数学类",
    "subject": "数量关系",
    "weight": 0.023591,
    "target_count": 13,
    "prereq": [
      "KP-M01",
      "KP-M22"
    ],
    "scope": "古典概率、独立重复、正态分布 3σ、平均数/中位数/方差与图表读数；不含排列组合计数（KP-M22）。",
    "anchors": [
      "exam1-035",
      "exam1-036",
      "exam2-031"
    ],
    "teaching_priority": "high",
    "note": "真题 3 题（exam1-035/036、exam2-031）；统计题也归此。",
    "question_count": 25,
    "anchor_ids": [
      "exam1-035",
      "exam1-036",
      "exam2-031"
    ],
    "teach_ready": true
  },
  {
    "code": "KP-M24",
    "name": "物理·热学",
    "domain": "数学类",
    "subject": "物理",
    "weight": 0.015727,
    "target_count": 10,
    "prereq": [
      "KP-M01"
    ],
    "scope": "理想气体内能、等容/等压过程、卡诺热机效率；不考电磁学与近代物理。",
    "anchors": [
      "exam1-003",
      "exam2-003"
    ],
    "teaching_priority": "low",
    "note": "真题 2 题（exam1-003、exam2-003）；题库任务未安排物理，需补题。",
    "question_count": 2,
    "anchor_ids": [
      "exam1-003",
      "exam2-003"
    ],
    "teach_ready": true
  },
  {
    "code": "KP-M25",
    "name": "物理·光学",
    "domain": "数学类",
    "subject": "物理",
    "weight": 0.015727,
    "target_count": 10,
    "prereq": [
      "KP-M01",
      "KP-M05"
    ],
    "scope": "折射定律、全反射临界角、光栅衍射级数；不考波动光学干涉/偏振的复杂计算。",
    "anchors": [
      "exam1-004",
      "exam2-004"
    ],
    "teaching_priority": "low",
    "note": "真题 2 题（exam1-004、exam2-004）；题库任务未安排物理，需补题。",
    "question_count": 2,
    "anchor_ids": [
      "exam1-004",
      "exam2-004"
    ],
    "teach_ready": true
  },
  {
    "code": "KP-X01",
    "name": "近义与反义",
    "domain": "行测类",
    "subject": "言语理解",
    "weight": 0.051675,
    "target_count": 12,
    "prereq": [],
    "scope": "近义词、反义词、褒贬色彩、语义轻重；不涉及成语典故与语法结构。",
    "anchors": [
      "exam1-007",
      "exam2-007"
    ],
    "teaching_priority": "high",
    "note": "真题 2 题（exam1-007、exam2-007）。",
    "question_count": 2,
    "anchor_ids": [
      "exam1-007",
      "exam2-007"
    ],
    "teach_ready": true
  },
  {
    "code": "KP-X02",
    "name": "选词填空",
    "domain": "行测类",
    "subject": "言语理解",
    "weight": 0.047488,
    "target_count": 13,
    "prereq": [
      "KP-X01"
    ],
    "scope": "实词/成语/关联词在语境中的搭配与辨析；不含近义反义的孤立判断（KP-X01）。",
    "anchors": [
      "exam1-019",
      "exam2-015",
      "exam2-017"
    ],
    "teaching_priority": "high",
    "note": "真题 3 题；T07 题库安排逻辑填空 20 题。",
    "question_count": 49,
    "anchor_ids": [
      "exam1-019",
      "exam2-015",
      "exam2-017"
    ],
    "teach_ready": true
  },
  {
    "code": "KP-X03",
    "name": "病句与语法",
    "domain": "行测类",
    "subject": "言语理解",
    "weight": 0.028391,
    "target_count": 11,
    "prereq": [],
    "scope": "成分残缺、搭配不当、语序不当、句式杂糅、关联词与句式关系；不含选词（KP-X02）。",
    "anchors": [
      "exam1-011",
      "exam2-019"
    ],
    "teaching_priority": "medium",
    "note": "真题 2 题（exam1-011、exam2-019）。",
    "question_count": 29,
    "anchor_ids": [
      "exam1-011",
      "exam2-019"
    ],
    "teach_ready": true
  },
  {
    "code": "KP-X04",
    "name": "语句衔接",
    "domain": "行测类",
    "subject": "言语理解",
    "weight": 0.032986,
    "target_count": 13,
    "prereq": [],
    "scope": "语句排序、语句填空、下文推断/接语；不含整段主旨概括（KP-X05）。",
    "anchors": [
      "exam1-012",
      "exam2-010",
      "exam2-021",
      "exam2-022"
    ],
    "teaching_priority": "high",
    "note": "真题 4 题；T07 的排序/接语题归此。",
    "question_count": 35,
    "anchor_ids": [
      "exam1-012",
      "exam2-010",
      "exam2-021",
      "exam2-022"
    ],
    "teach_ready": true
  },
  {
    "code": "KP-X05",
    "name": "片段阅读·主旨",
    "domain": "行测类",
    "subject": "言语理解",
    "weight": 0.060458,
    "target_count": 13,
    "prereq": [],
    "scope": "主旨概括、标题选择、意图判断、作者观点；不含细节比对（KP-X06）。",
    "anchors": [
      "exam1-018",
      "exam2-016",
      "exam2-018",
      "exam2-020",
      "exam2-026"
    ],
    "teaching_priority": "high",
    "note": "真题 5 题（exam1-018、exam2-016/018/020/026）。",
    "question_count": 62,
    "anchor_ids": [
      "exam1-018",
      "exam2-016",
      "exam2-018",
      "exam2-020",
      "exam2-026"
    ],
    "teach_ready": true
  },
  {
    "code": "KP-X06",
    "name": "片段阅读·细节",
    "domain": "行测类",
    "subject": "言语理解",
    "weight": 0.024816,
    "target_count": 12,
    "prereq": [
      "KP-X05"
    ],
    "scope": "细节判断、文意理解、正误辨析；不含主旨与意图（KP-X05）。",
    "anchors": [
      "exam1-015",
      "exam1-016",
      "exam1-017"
    ],
    "teaching_priority": "high",
    "note": "真题 3 题（exam1-015/016/017）。",
    "question_count": 26,
    "anchor_ids": [
      "exam1-015",
      "exam1-016",
      "exam1-017"
    ],
    "teach_ready": true
  },
  {
    "code": "KP-X07",
    "name": "定义判断",
    "domain": "行测类",
    "subject": "判断推理",
    "weight": 0.037173,
    "target_count": 12,
    "prereq": [],
    "scope": "单定义/多定义的要件匹配，选最符合/最不符合；不含类比与逻辑推理。",
    "anchors": [
      "exam1-020",
      "exam1-022",
      "exam2-028"
    ],
    "teaching_priority": "high",
    "note": "真题 3 题（exam1-020/022、exam2-028）。",
    "question_count": 38,
    "anchor_ids": [
      "exam1-020",
      "exam1-022",
      "exam2-028"
    ],
    "teach_ready": true
  },
  {
    "code": "KP-X08",
    "name": "类比推理",
    "domain": "行测类",
    "subject": "判断推理",
    "weight": 0.02114,
    "target_count": 12,
    "prereq": [],
    "scope": "词项间的种属、组成、功能、对应、条件、并列关系；不含定义判断（KP-X07）。",
    "anchors": [
      "exam1-030",
      "exam2-014"
    ],
    "teaching_priority": "medium",
    "note": "真题 2 题（exam1-030、exam2-014）。",
    "question_count": 22,
    "anchor_ids": [
      "exam1-030",
      "exam2-014"
    ],
    "teach_ready": true
  },
  {
    "code": "KP-X09",
    "name": "前提假设",
    "domain": "行测类",
    "subject": "判断推理",
    "weight": 0.029922,
    "target_count": 12,
    "prereq": [],
    "scope": "论证缺环、前提假设、否定代入；不含加强削弱（KP-X10）。",
    "anchors": [
      "exam1-023",
      "exam2-029",
      "exam2-030"
    ],
    "teaching_priority": "medium",
    "note": "真题 3 题（exam1-023、exam2-029/030）。",
    "question_count": 31,
    "anchor_ids": [
      "exam1-023",
      "exam2-029",
      "exam2-030"
    ],
    "teach_ready": true
  },
  {
    "code": "KP-X10",
    "name": "加强削弱",
    "domain": "行测类",
    "subject": "判断推理",
    "weight": 0.039318,
    "target_count": 11,
    "prereq": [
      "KP-X09"
    ],
    "scope": "加强/削弱论点、补充论据、拆桥；不含前提假设（KP-X09）。",
    "anchors": [
      "exam1-021",
      "exam1-028"
    ],
    "teaching_priority": "high",
    "note": "真题 2 题（exam1-021/028）。",
    "question_count": 39,
    "anchor_ids": [
      "exam1-021",
      "exam1-028"
    ],
    "teach_ready": true
  },
  {
    "code": "KP-X11",
    "name": "假言与朴素逻辑",
    "domain": "行测类",
    "subject": "判断推理",
    "weight": 0.017565,
    "target_count": 11,
    "prereq": [],
    "scope": "充分/必要条件、逆否命题、真假话、简单排列匹配；不含论证类（KP-X09/X10）。",
    "anchors": [
      "exam2-023"
    ],
    "teaching_priority": "medium",
    "note": "exam2-023 考假言推理。",
    "question_count": 18,
    "anchor_ids": [
      "exam2-023"
    ],
    "teach_ready": true
  },
  {
    "code": "KP-X12",
    "name": "图形规律",
    "domain": "行测类",
    "subject": "图形推理",
    "weight": 0.059436,
    "target_count": 14,
    "prereq": [],
    "scope": "笔画/汉字结构、对称、旋转翻转、叠加、数量规律、九宫格；不含立体图形（KP-X13）。",
    "anchors": [
      "exam1-009",
      "exam1-041",
      "exam1-043",
      "exam2-009",
      "exam2-024",
      "exam2-025",
      "exam2-039",
      "exam2-044",
      "exam2-045"
    ],
    "teaching_priority": "high",
    "note": "真题 7 题；T06 题库主力。",
    "question_count": 65,
    "anchor_ids": [
      "exam1-009",
      "exam1-041",
      "exam1-043",
      "exam2-009",
      "exam2-024",
      "exam2-025",
      "exam2-039",
      "exam2-044",
      "exam2-045"
    ],
    "teach_ready": true
  },
  {
    "code": "KP-X13",
    "name": "立体图形",
    "domain": "行测类",
    "subject": "图形推理",
    "weight": 0.063011,
    "target_count": 14,
    "prereq": [
      "KP-M05"
    ],
    "scope": "展开图折叠、截面形状、三视图/俯视图；不含平面图形规律（KP-X12）。",
    "anchors": [
      "exam1-014",
      "exam1-039",
      "exam1-040",
      "exam1-042",
      "exam1-044",
      "exam1-045",
      "exam2-012",
      "exam2-040",
      "exam2-041",
      "exam2-042",
      "exam2-043"
    ],
    "teaching_priority": "high",
    "note": "真题 8 题；截面/展开/三视图全部归此。",
    "question_count": 71,
    "anchor_ids": [
      "exam1-014",
      "exam1-039",
      "exam1-040",
      "exam1-042",
      "exam1-044",
      "exam1-045",
      "exam2-012",
      "exam2-040",
      "exam2-041",
      "exam2-042",
      "exam2-043"
    ],
    "teach_ready": true
  },
  {
    "code": "KP-X14",
    "name": "资料分析",
    "domain": "行测类",
    "subject": "资料分析",
    "weight": 0.022672,
    "target_count": 12,
    "prereq": [
      "KP-M20"
    ],
    "scope": "增长率、比重、平均数、倍数、综合判断，材料为表格/柱状/折线图；不含纯数学应用题。",
    "anchors": [
      "exam1-008",
      "exam2-008"
    ],
    "teaching_priority": "high",
    "note": "真题 2 题；T05 题库 50 题。",
    "question_count": 23,
    "anchor_ids": [
      "exam1-008",
      "exam2-008"
    ],
    "teach_ready": true
  },
  {
    "code": "KP-X15",
    "name": "历史常识",
    "domain": "行测类",
    "subject": "常识判断",
    "weight": 0.019608,
    "target_count": 11,
    "prereq": [],
    "scope": "中国古代史重大事件、制度、人物与近代史常识；不含地理与科技。",
    "anchors": [
      "exam1-006",
      "exam2-005"
    ],
    "teaching_priority": "medium",
    "note": "真题 2 题（exam1-006、exam2-005）。",
    "question_count": 21,
    "anchor_ids": [
      "exam1-006",
      "exam2-005"
    ],
    "teach_ready": true
  },
  {
    "code": "KP-X16",
    "name": "地理常识",
    "domain": "行测类",
    "subject": "常识判断",
    "weight": 0.019608,
    "target_count": 10,
    "prereq": [],
    "scope": "气候类型、地球运动、区域地理与中国地理；不含历史与法律。",
    "anchors": [
      "exam1-005",
      "exam2-006"
    ],
    "teaching_priority": "medium",
    "note": "真题 2 题（exam1-005、exam2-006）。",
    "question_count": 21,
    "anchor_ids": [
      "exam1-005",
      "exam2-006"
    ],
    "teach_ready": true
  },
  {
    "code": "KP-X17",
    "name": "法律科技常识",
    "domain": "行测类",
    "subject": "常识判断",
    "weight": 0.017565,
    "target_count": 12,
    "prereq": [],
    "scope": "宪法/民法/劳动法基础、政治经济常识、科技生活常识、铁路安全规章；不含历史地理（KP-X15/X16）。",
    "anchors": [],
    "teaching_priority": "low",
    "note": "真题无锚题；T08 的政治法律/经济/科技/铁路常识归此。",
    "question_count": 18,
    "anchor_ids": [],
    "teach_ready": true
  }
];
if (typeof globalThis !== "undefined") globalThis.KP_DATA = KP_DATA;
