/* exam1-data.js — 2026-11-28 知识点合并后重新映射 kp/kp_name */
const EXAM1_DATA = [
  {
    "id": "exam1-001",
    "source": "exam1",
    "origin": "真题一（教师题库）",
    "type": "fill",
    "subject": "数学基础",
    "kp": "KP-M03",
    "kp_name": "函数与导数",
    "stem": "求当n趋近于无穷大时，8∗(2+4+6+8+⋯+n)/n2的极限值=____.",
    "options": [],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "2",
    "answer_letters": "",
    "explanation": "偶数序列求和 2+4+…+n≈n²/4, 原式=8·(n²/4)/n²=2.",
    "difficulty": 3,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam1-002",
    "source": "exam1",
    "origin": "真题一（教师题库）",
    "type": "fill",
    "subject": "数学基础",
    "kp": "KP-M03",
    "kp_name": "函数与导数",
    "stem": "极限lim (n→∞)​[1/(n2+n+1)+2/(n2+n+2)+⋯+n/(n2+n+n)]的值为1/____。",
    "options": [],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "2",
    "answer_letters": "",
    "explanation": "通项 k/(n²+n+k)≈k/n², 求和≈(1+2+…+n)/n²=n(n+1)/(2n²)→1/2, 故空白=2.",
    "difficulty": 3,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam1-003",
    "source": "exam1",
    "origin": "真题一（教师题库）",
    "type": "fill",
    "subject": "物理",
    "kp": "KP-M24",
    "kp_name": "物理·热学",
    "stem": "2mol双原子理想气体，温度从400K升高到500K，等容过程的内能变化与等压过程的内能变化之比为1. ____ 。",
    "options": [],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "1",
    "answer_letters": "",
    "explanation": "理想气体内能只与温度有关, 等容与等压过程 ΔU 相同, 比值为 1.",
    "difficulty": 3,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam1-004",
    "source": "exam1",
    "origin": "真题一（教师题库）",
    "type": "fill",
    "subject": "物理",
    "kp": "KP-M24",
    "kp_name": "物理常识",
    "stem": "光从玻璃（n1​=1.5）入射到空气（n2​=1），临界角C为arcsin(2/____)。",
    "options": [],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "3",
    "answer_letters": "",
    "explanation": "临界角 sinC=n₂/n₁=1/1.5=2/3, 即 C=arcsin(2/3), 故空白=3.",
    "difficulty": 3,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam1-005",
    "source": "exam1",
    "origin": "真题一（教师题库）",
    "type": "multi",
    "subject": "常识判断",
    "kp": "KP-X16",
    "kp_name": "地理常识",
    "stem": "(多选)下列关于气候类型分布与成因的说法，正确的两项是（ ）。",
    "options": [
      "温带季风气候仅分布在亚洲东部，因亚欧大陆与太平洋的海陆热力性质差异显著，形成冬夏季风交替控制",
      "亚热带季风气候夏季高温多雨，冬季温和少雨，成因与温带季风气候相同，均受气压带风带季节移动",
      "热带沙漠气候全年炎热干燥，仅分布在南北回归线附近的大陆西岸，因受副热带高气压带或信风带控制",
      "热带草原气候分布在南北纬10-20°，夏季受赤道低气压带控制多雨，冬季受信风带控制少雨，有明显干湿季"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "AD",
    "answer_letters": "AD",
    "explanation": "A 正确, 温带季风因海陆热力差异形成; B 错误, 亚热带季风成因同温带季风, 非气压带风带移动; C 错误, 热带沙漠并非仅分布在回归线附近大陆西岸, 大陆内部也有分布, “仅”表述绝对; D 正确, 热带草原南北纬 10-20°.",
    "difficulty": 3,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam1-006",
    "source": "exam1",
    "origin": "真题一（教师题库）",
    "type": "multi",
    "subject": "常识判断",
    "kp": "KP-X15",
    "kp_name": "历史常识",
    "stem": "（多选）下列关于春秋战国时期“变法运动”的表述，符合史实的是（ ）。",
    "options": [
      "商鞅变法中“废分封，行县制”将地方管理权收归中央，“奖励军功”则彻底废除世卿世禄制，推动秦国军功地主崛起",
      "李悝在魏国变法时制定《法经》，这是我国历史上第一部比较系统的成文法典，其“重农抑商”政策直接引发商业衰退",
      "吴起在楚国变法“明法审令”，裁汰冗余官吏以节省财政开支，还推行封君禄禄，因触动旧贵族利益最终被刺杀",
      "管仲在齐国推行相地而衰征，根据土地肥沃程度征收不同赋税，打破井田制限制，促进了齐国农业发展"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "ACD",
    "answer_letters": "ACD",
    "explanation": "A 正确, 商鞅废分封行县制、奖励军功; B 错误, 《法经》为刑法典, 重农抑商是后世政策, 并未由此引发商业衰退; C 正确, 吴起明法审令被刺杀; D 正确, 管仲相地而衰征.",
    "difficulty": 3,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam1-007",
    "source": "exam1",
    "origin": "真题一（教师题库）",
    "type": "multi",
    "subject": "言语理解",
    "kp": "KP-X02",
    "kp_name": "选词填空（含近义辨析）",
    "stem": "（多选）下列词语中，与“固执”语义相近且感情色彩相同的是（ ）。",
    "options": [
      "顽固",
      "执拗",
      "坚定",
      "执着"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "AB",
    "answer_letters": "AB",
    "explanation": "固执为贬义词, 顽固(贬)、执拗(贬)同; 坚定(褒)、执着(褒或中性)不同.",
    "difficulty": 3,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam1-008",
    "source": "exam1",
    "origin": "真题一（教师题库）",
    "type": "multi",
    "subject": "资料分析",
    "kp": "KP-X14",
    "kp_name": "资料分析",
    "stem": "（多选）下面是一家电商企业近三年不同季度（第一季度、第二季度、第三季度、第四季度）的销售额（万元）表格：\n表格\n请分析上述表格的内容，并回答问题：若要依据此表格数据写一篇关于该电商企业销售业绩分析的文章，以下哪些结论可作为文章观点之一？（   ）",
    "options": [
      "“第一季度销售额最低，表明年初市场需求不足”",
      "“第三季度销售额增长幅度相对稳定，企业运营较为平稳”",
      "“各季度销售额逐年上升，反映出企业市场竞争力不断增强”",
      "“第四季度销售额最高，说明节日促销活动效果显著”"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "C",
    "answer_letters": "C",
    "explanation": "A 推断过度; B 推断过度; C 各季度均逐年增长, 反映竞争力增强; D 推断过度. 选 C.",
    "difficulty": 4,
    "confidence": "medium",
    "defects": [
      "题干引用“表格”但表格数据缺失，且多选题只有 C 一个答案，无法正常作答；T14 复核暂按存疑题只读处理"
    ],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam1-009",
    "source": "exam1",
    "origin": "真题一（教师题库）",
    "type": "single",
    "subject": "图形推理",
    "kp": "KP-X12",
    "kp_name": "图形规律",
    "stem": "推演下列图片之间的规律，填入空白方框内最合适的选项（     ）。\n",
    "options": [],
    "images": [
      "assets/exam1/image1.png"
    ],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B",
    "answer_letters": "B",
    "explanation": "原图前三个图案均为圆中逐次切割, 第四个应呈现圆环状(中心被挖空), 与 B 一致.",
    "difficulty": 3,
    "confidence": "low",
    "defects": [
      "与 exam2-044 为同题，答案存在 B/D 冲突；本题按“暗部面积递缩”取 B，需以原卷核对，暂不计分"
    ],
    "tags": [
      "真题",
      "图形"
    ]
  },
  {
    "id": "exam1-010",
    "source": "exam1",
    "origin": "真题一（教师题库）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M17",
    "kp_name": "容斥原理",
    "stem": "某体检环节，需检测血常规和肝功能两项指标，血常规合格的人数占总人数的75%，肝功能合格的人数占总人数的80%，两项都合格的人数占总人数的65%，两项都不合格的人数有20人，参加体检的总人数是（ ）人。",
    "options": [
      "200",
      "250",
      "300",
      "350"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A 200",
    "answer_letters": "A",
    "explanation": "至少一项合格的占比=75%+80%-65%=90%, 两项都不合格=10%, 20人占10%, 总人数=200.",
    "difficulty": 3,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam1-011",
    "source": "exam1",
    "origin": "真题一（教师题库）",
    "type": "single",
    "subject": "言语理解",
    "kp": "KP-X03",
    "kp_name": "病句与语法",
    "stem": "下列句子中，没有语病且表意明确的一项是：()",
    "options": [
      "能否保持积极乐观的心态，是一个人能否战胜困难的关键因素",
      "通过这次社会实践活动，使我们深刻地认识到团队合作的重要性",
      "这篇文章的观点和内容，不得不说非常深刻，见解独特",
      "为了防止这类交通事故不再发生，我们加强了交通安全教育"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "C",
    "answer_letters": "C",
    "explanation": "A 两面对一面错; B 主语残缺; C 观点和内容...深刻基本通顺, 其它更错; D 防止不再双重否定错.",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam1-012",
    "source": "exam1",
    "origin": "真题一（教师题库）",
    "type": "single",
    "subject": "言语理解",
    "kp": "KP-X04",
    "kp_name": "语句衔接",
    "stem": "请将以下句子重新排列，语意连贯的一项是：()①这些数据不仅为城市交通规划提供依据，还能帮助网约车平台优化派单效率②随着智慧城市建设的推进，城市交通流量数据的收集与分析愈发重要③例如，通过实时采集主干道车流速度、拥堵时长等数据，可动态调整交通信号灯时长④同时，交通数据还能为市民出行提供参考，如避开高峰路段，选择最优路线⑤目前，多数城市已通过摄像头、传感器等设备实现交通数据的实时采集",
    "options": [
      "⑤③②①④",
      "⑤②③④①",
      "②⑤③①④",
      "②③⑤①④"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "C",
    "answer_letters": "C",
    "explanation": "②总起→⑤现状→③举例→①进一步应用→④补充市民出行. 顺序:②⑤③①④, 选 C.",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam1-013",
    "source": "exam1",
    "origin": "真题一（教师题库）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M16",
    "kp_name": "和差倍与盈亏（含鸡兔同笼）",
    "stem": "小潘周一至周五每天跑步，当天若6点准时下班，则跑5公里；若6点至7点间下班，则跑4公里；若7点及以后下班，则跑2公里。运动软件显示，小潘两周内共跑了43公里，且3种下班时间的情况均存在，问小潘这两周内可能有几天未准时下班？(   )",
    "options": [
      "2",
      "3",
      "1",
      "4"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 3",
    "answer_letters": "B",
    "explanation": "设准时 a 天、6-7点 b 天、7点后 c 天. 5a+4b+2c=43, a+b+c=10, 解得 (a,b,c)=(5,4,1)→未准时 5 天 或 (7,1,2)→未准时 3 天. 选项中 3 符合, 选 B.",
    "difficulty": 3,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam1-014",
    "source": "exam1",
    "origin": "真题一（教师题库）",
    "type": "single",
    "subject": "图形推理",
    "kp": "KP-X13",
    "kp_name": "立体图形",
    "stem": "立方体棱长不相等（非正方体），体对角线为黑色线段（标注“体对角线”），紫色平面经过体对角线且平行于立方体的一组对面的边，平面切割立方体形成的截面标注“截面”。下列选项中与截面形状一致的是（ ）。",
    "options": [
      "等腰三角形",
      "菱形",
      "长方形",
      "正方形"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "C 长方形",
    "answer_letters": "C",
    "explanation": "截面过体对角线且平行一对对面边, 两组邻边垂直, 故截面为长方形.",
    "difficulty": 3,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam1-015",
    "source": "exam1",
    "origin": "真题一（教师题库）",
    "type": "single",
    "subject": "言语理解",
    "kp": "KP-X06",
    "kp_name": "片段阅读·细节",
    "stem": "中国古代雕塑在表现人体方面多采用装饰化、图案化的手法，富有象征性和寓意性。西方现代派雕塑日益走向抽象化，是寓意化的进一步发展，它常常以大块几何形体的组合来表现一种朦胧的情绪。这段文字理解恰当的是（ ）。",
    "options": [
      "我国传统雕塑造型生动、表情丰富，以及装饰化、图画化的表现手法",
      "西方雕塑具有一种行云流水的温婉之美",
      "西方雕塑宜追求写实化和具象化",
      "中国古代雕塑过于多样而失去了它所再现的内容的明确含义"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A",
    "answer_letters": "A",
    "explanation": "A 中装饰化、图画化与原文装饰化、图案化对应; B 温婉无依据; C 与原文抽象化矛盾; D 与富有象征寓意矛盾. 选 A.",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam1-016",
    "source": "exam1",
    "origin": "真题一（教师题库）",
    "type": "single",
    "subject": "言语理解",
    "kp": "KP-X06",
    "kp_name": "片段阅读·细节",
    "stem": "汉字是世界文明史上的一大奇迹，汉字起源于远古刻画符号，历经商朝的甲骨文、周代的金文、秦朝的小篆、汉代的隶书、唐代的楷书等演变过程，形成今日所用的规范汉字。对于这段文字，以下理解不准确的是（ ）。",
    "options": [
      "每一个汉字都是劳动的产物，是古代中国人对大自然的认识和描摹",
      "汉字的演变过程是汉字形体逐步规范化、稳定化的过程",
      "汉字简化失去了最根本的传统文化",
      "汉字确定了中国古代的历史叙述"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "C",
    "answer_letters": "C",
    "explanation": "原文未提简化与失去传统文化, C 属于无中生有.",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam1-017",
    "source": "exam1",
    "origin": "真题一（教师题库）",
    "type": "single",
    "subject": "言语理解",
    "kp": "KP-X06",
    "kp_name": "片段阅读·细节",
    "stem": "科学界在之前的研究中评估世界范围内的CO₂指数将在80年后达到700ppm，如果这一假设是真的，2400年海洋环流将会崩溃。欧洲海洋研究所的研究显示，此前的气候模型可能彻底低估了海洋环流崩溃的可能性。根据以上文字，2400年海洋环流崩溃的可能性比之前的研究（ ）。",
    "options": [
      "更小",
      "一样",
      "更大",
      "无法判断"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "C 更大",
    "answer_letters": "C",
    "explanation": "原文明确指出此前研究低估了崩溃的可能性, 故实际可能性更大.",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam1-018",
    "source": "exam1",
    "origin": "真题一（教师题库）",
    "type": "single",
    "subject": "言语理解",
    "kp": "KP-X05",
    "kp_name": "片段阅读·主旨",
    "stem": "马斯洛认为需要层次越低，力量越大，潜力越大。随着需要层次的上升，需要的力量相应减弱。高级需要出现之前，必须先满足低级需要。在从动物到人的进化中，高级需要出现得比较晚，婴儿有生理需要和安全需要，但自我实现需要在成人后出现；所有生物都需要食物和水分，但是只有人类才有自我实现的需要。这段文字旨在强调（     ）。",
    "options": [
      "低级需要只有人类才有",
      "低级需要的潜力大",
      "低级需要和高级需要的关系",
      "婴儿有生理需要和安全需要"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "C",
    "answer_letters": "C",
    "explanation": "段旨在说明低层次需要与高层次需要的关系(低级力量大、潜力大, 高级前须先满足低级), 选 C.",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam1-019",
    "source": "exam1",
    "origin": "真题一（教师题库）",
    "type": "single",
    "subject": "言语理解",
    "kp": "KP-X02",
    "kp_name": "选词填空",
    "stem": "平台经济的规范发展，既要____其创新活力，也要____其可能带来的风险挑战。",
    "options": [
      "释放 应对",
      "激发 防范",
      "增强 规避",
      "保持 化解"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 激发 防范",
    "answer_letters": "B",
    "explanation": "搭配创新活力用激发; 搭配风险挑战用防范. 选 B.",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam1-020",
    "source": "exam1",
    "origin": "真题一（教师题库）",
    "type": "single",
    "subject": "判断推理",
    "kp": "KP-X07",
    "kp_name": "定义判断",
    "stem": "夸张是运用丰富的想象力，在客观现实的基础上有目的地放大或缩小事物的形象特征，以增强表达效果的修辞手法，也叫夸饰或铺张。根据上述定义，下列诗句中使用了夸张的是（    ）。",
    "options": [
      "白发三千丈，缘愁似个长",
      "玉阶生白露，夜久侵罗袜",
      "柴门闻犬吠，风雪夜归人",
      "我有所念人，隔在远远乡"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A",
    "answer_letters": "A",
    "explanation": "白发三千丈极言白发之长, 是夸张; BCD 均为写实或叙事, 非夸张.",
    "difficulty": 3,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam1-021",
    "source": "exam1",
    "origin": "真题一（教师题库）",
    "type": "single",
    "subject": "判断推理",
    "kp": "KP-X10",
    "kp_name": "加强削弱",
    "stem": "动物睡觉的时候也会做梦。神经学家利用老鼠进行了动物做梦的实验，他先让老鼠在一个迷宫里乱跑，同时记录老鼠此时的脑电波。等老鼠睡着后，他发现此时老鼠大脑内负责记忆的海马体的活动情况跟在迷宫里跑的时候基本一致。这表明，老鼠梦见的就是睡觉前在迷宫里的场景。因此，神经学家得出结论，动物的做梦内容与白天的经历有关。以下哪项如果为真，最能加强上述结论？(    )",
    "options": [
      "在白天经历过打斗的猫，往往在梦境中会出现攻击行为",
      "鸟类动物都会做梦，不过大多数种类只做短暂的梦",
      "人并非是唯一会做梦、有意识并拥有道德地位的生物",
      "老鼠可能会失眠，原因与人类相同，即源于压力和焦虑"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A",
    "answer_letters": "A",
    "explanation": "A 直接用猫的实验加强动物做梦与白天经历有关; BCD 与结论无关.",
    "difficulty": 3,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam1-022",
    "source": "exam1",
    "origin": "真题一（教师题库）",
    "type": "single",
    "subject": "判断推理",
    "kp": "KP-X07",
    "kp_name": "定义判断",
    "stem": "自我意识是人格的重要组成部分，其内涵包括认识自己的身体状况（如身高、体重、体态等）、心理特征（如兴趣、能力、气质、性格等）以及自己与他人的关系（如自己与周围人相处的关系、自己在集体中的位置与作用等）。根据上述定义，下列不属于自我意识的是（    ）。",
    "options": [
      "韩某认为自己的体态需要矫正",
      "崔某觉得自己的性格偏内向",
      "李某觉得自己不适合创业",
      "赵某觉得自己在公司几乎没有真心的朋友"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "C",
    "answer_letters": "C",
    "explanation": "C 不适合创业涉及外部行动选择, 非单纯心理特征, 不属于自我意识范畴.",
    "difficulty": 3,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam1-023",
    "source": "exam1",
    "origin": "真题一（教师题库）",
    "type": "single",
    "subject": "判断推理",
    "kp": "KP-X09",
    "kp_name": "前提假设",
    "stem": "自行车制造商的技术保守主义反映了他们试图满足的需求类型。唯一对创新真正感兴趣并愿意为此付费的骑自行车的人是自行车赛车手。因此，自行车技术的创新受到当局为自行车比赛竞争目的所接受的标准的限制。以下哪一项是得出上述结论所做的假设？(    )",
    "options": [
      "除非高性能竞赛自行车的市场扩大，否则廉价传统自行车的市场无法扩大。",
      "自行车制造商的技术保守主义主要源于他们希望生产一种无需改变就能适应不同国家市场的产品。",
      "自行车赛车手不会对官方认可的竞赛标准之外的创新产生强烈需求。",
      "高性能自行车更有可能因小作坊开发的技术创新而得到改进，而不是因大型制造企业开发的技术创新而得到改进。"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "C",
    "answer_letters": "C",
    "explanation": "结论依赖赛车手只关心官方标准内创新这一前提, 即赛车手对标准外创新无强烈需求, 选 C.",
    "difficulty": 3,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam1-024",
    "source": "exam1",
    "origin": "真题一（教师题库）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M06",
    "kp_name": "数字推理",
    "stem": "推演下列数字之间的规律，填入最为符合的一项：3，7，16，35，74，(    )。",
    "options": [
      "153",
      "159",
      "155",
      "157"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A 153",
    "answer_letters": "A",
    "explanation": "a_n=2a_{n-1}+(n-1): 3→7→16→35→74→153. 选 A.",
    "difficulty": 3,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam1-025",
    "source": "exam1",
    "origin": "真题一（教师题库）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M07",
    "kp_name": "数阵规律",
    "stem": "推演下列三角形数阵中数字之间的规律，填入中心处最为符合的一项（三角形三个顶点分别为4，5，6），即第一行：4；第二行：5 (   ) 6。",
    "options": [
      "36",
      "32",
      "38",
      "34"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "D 34",
    "answer_letters": "D",
    "explanation": "中心 = 5×6 + 4 = 34, 选 D.",
    "difficulty": 3,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam1-026",
    "source": "exam1",
    "origin": "真题一（教师题库）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M06",
    "kp_name": "数字推理",
    "stem": "推演下列数字各位和决定增量的数列中数字之间的规律，填入括号内最为符合的一项：12，15，21，30，42，(    )。",
    "options": [
      "59",
      "58",
      "57",
      "60"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "C 57",
    "answer_letters": "C",
    "explanation": "差分为 3,6,9,12,...递增 3, 故下一项=42+15=57.",
    "difficulty": 3,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam1-027",
    "source": "exam1",
    "origin": "真题一（教师题库）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M07",
    "kp_name": "数阵规律",
    "stem": "推演下列数阵中数字之间的规律，填入第三行第三个位置最为符合的一项，其中，第一行：1，3，5；第二行：2，6，10；第三行：3，9，（    ）",
    "options": [
      "17",
      "15",
      "13",
      "12"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 15",
    "answer_letters": "B",
    "explanation": "每行递增差递增: 第3行 3, 3+6=9, 9+6=15, 选 B.",
    "difficulty": 3,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam1-028",
    "source": "exam1",
    "origin": "真题一（教师题库）",
    "type": "single",
    "subject": "判断推理",
    "kp": "KP-X10",
    "kp_name": "加强削弱",
    "stem": "有研究表明芹菜中含有的芹菜素、3-n-丁基苯酞等降压成分可以舒张血管，具有潜在的降低血压功效，并且芹菜当中含有的钾离子比较丰富，对于高血压患者来说，多吃钾离子含量高的食物，是有助于控制血压的。因此，有人认为一天一杯芹菜汁可以降低血压。以下能够削弱上述结论的有几项？(    )①芹菜中有可降低血压的成分，但通过日常食用所摄取的量还远远不够②含钾离子比较高的蔬菜、水果都能起到降低血压的效果③芹菜降低血压的功效只存在于理论阶段，实际实验所达到的降压效果微乎其微④高血压患者只要遵照医嘱，并保持健康的生活习惯就能控制好自己的血压",
    "options": [
      "3项",
      "1项",
      "4项",
      "2项"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "D 2项",
    "answer_letters": "D",
    "explanation": "①削弱(量不足)、③削弱(效果微); ②支持(其他含钾也降压反而间接支持芹菜); ④无关. 共削弱 2 项.",
    "difficulty": 3,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam1-029",
    "source": "exam1",
    "origin": "真题一（教师题库）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M07",
    "kp_name": "数阵规律",
    "stem": "推演下列数阵中数字之间的规律，填入问号处最为符合的一项：第一行：2，5，11；第二行：3，7，15；第三行：4，9，(     )。",
    "options": [
      "21",
      "23",
      "19",
      "17"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "C 19",
    "answer_letters": "C",
    "explanation": "每行差递增: 第3行 4, 4+5=9, 9+10=19, 选 C.",
    "difficulty": 3,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam1-030",
    "source": "exam1",
    "origin": "真题一（教师题库）",
    "type": "single",
    "subject": "判断推理",
    "kp": "KP-X08",
    "kp_name": "类比推理",
    "stem": "氨基酸：蛋白质，相当于（     ）。",
    "options": [
      "大豆：豆浆",
      "老师：学校",
      "树木：森林",
      "蚂蚁：蚁穴"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "C",
    "answer_letters": "C",
    "explanation": "氨基酸→蛋白质是单体→高聚物的关系; 树木→森林是个体→集合, 类似. 选 C.",
    "difficulty": 3,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam1-031",
    "source": "exam1",
    "origin": "真题一（教师题库）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M21",
    "kp_name": "日期与年龄",
    "stem": "小明发现，将自己的出生日期中，月份乘13，日期乘36，所得的两数再进行相加得到660。则可以推测，小明出生在第（    ）季度。",
    "options": [
      "一",
      "二",
      "四",
      "三"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "C 第四季度",
    "answer_letters": "C",
    "explanation": "设月份 m、日期 d: 13m+36d=660, 得 m=12, d=14. 12 月属第四季度, 选 C.",
    "difficulty": 3,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam1-032",
    "source": "exam1",
    "origin": "真题一（教师题库）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M16",
    "kp_name": "和差倍与盈亏",
    "stem": "某楼盘公开发售当天就很火爆，当天下午3点统计发现，如果再卖出100套，则已卖出的数量与未卖出的数量相等；如果再卖出300套，则剩下的是已卖出的数量的一半，问该楼盘一共有（     ）套房子。",
    "options": [
      "2800",
      "3000",
      "1200",
      "2600"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "C 1200",
    "answer_letters": "C",
    "explanation": "设已售 x 套、未售 y 套：由 x+100=y-100 得 y=x+200；代入 y-300=(x+300)/2，得 x=500、y=700，总数 T=1200。原解析解出的 550/750 代回第二个条件不成立（450≠425），选项 C 原印 1300 系笔误，按答案字母 C 修正为 1200。",
    "difficulty": 3,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam1-033",
    "source": "exam1",
    "origin": "真题一（教师题库）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M09",
    "kp_name": "数列",
    "stem": "已知数列kn​的通项公式为kn=-1n×(2n−1)，该数列的前8项和S8​的值是（    ）。",
    "options": [
      "9",
      "11",
      "10",
      "8"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "D 8",
    "answer_letters": "D",
    "explanation": "k_n=(-1)^n·(2n-1): -1,3,-5,7,-9,11,-13,15. S₈=2+2+2+2=8.",
    "difficulty": 3,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam1-034",
    "source": "exam1",
    "origin": "真题一（教师题库）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M09",
    "kp_name": "等比数列",
    "stem": "已知数列{wn}{wn​}满足w1=2w1​=2，且wn+1=2wn−1wn+1​=2wn​−1，若数列{wn+k}{wn​+k}为等比数列，则kk的值是（     ）。",
    "options": [
      "1",
      "2",
      "-1",
      "0"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "C -1",
    "answer_letters": "C",
    "explanation": "w_n=2^{n-1}+1, w_n+k 等比要求 w_1+k=1+k=0, 故 k=-1. 此时 w_n-1: 1,2,4,8,...公比 2.",
    "difficulty": 3,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam1-035",
    "source": "exam1",
    "origin": "真题一（教师题库）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M23",
    "kp_name": "概率与统计",
    "stem": "某工厂生产的零件尺寸服从正态分布N(50,2²)(单位：mm)，则尺寸在48-52mm之间的零件占比约为（     ）。",
    "options": [
      "0.9973",
      "0.9999",
      "0.9545",
      "0.6827"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "D 0.6827",
    "answer_letters": "D",
    "explanation": "P(|Z|<1)=2Φ(1)-1≈0.6827.",
    "difficulty": 3,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam1-036",
    "source": "exam1",
    "origin": "真题一（教师题库）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M23",
    "kp_name": "概率与统计",
    "stem": "某数字密码由4位数字组成，每位数字可从0-9中任选，且数字可重复，同时密码的第一位不能为0，该密码能被5整除的概率是（     ）。",
    "options": [
      "13/45",
      "1/5",
      "17/90",
      "11/45"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 1/5",
    "answer_letters": "B",
    "explanation": "总数 9×10³=9000; 能被 5 整除(末位 0 或 5): 9×10²×2=1800; 概率 1800/9000=1/5.",
    "difficulty": 3,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam1-037",
    "source": "exam1",
    "origin": "真题一（教师题库）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M13",
    "kp_name": "行程问题",
    "stem": "某天早晨，小明从家中骑自行车出发，经过一段平路和一个斜坡后到达学校。一到校门口，他发现自己忘带了课本，立刻骑车返回家中。从家到校门口再返回家，一共用了1个小时。假设当天小明在平路上的骑行速度为8公里/小时，上坡速度为6公里/小时，下坡速度为12公里/小时。那么，小明的家距离学校有多远?（     ）",
    "options": [
      "8",
      "4",
      "6",
      "5"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 4",
    "answer_letters": "B",
    "explanation": "设平路 p、坡 s. t=p/8+s/6+s/12+p/8=p/4+s/4=(p+s)/4=1, 故 p+s=4.",
    "difficulty": 3,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam1-038",
    "source": "exam1",
    "origin": "真题一（教师题库）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M20",
    "kp_name": "比例与增长率",
    "stem": "某餐厅今年接待人数比去年增加了20%，平均每位用餐费用下降了10%，去年餐厅的全年收入1000万元，今年收入（     ）万元。",
    "options": [
      "1000",
      "1080",
      "980",
      "1100"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B 1080",
    "answer_letters": "B",
    "explanation": "今年收入=1.2×0.9×去年=1.08×1000=1080 万元.",
    "difficulty": 3,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam1-039",
    "source": "exam1",
    "origin": "真题一（教师题库）",
    "type": "single",
    "subject": "图形推理",
    "kp": "KP-X13",
    "kp_name": "立体图形",
    "stem": "一个正三棱锥被一个垂直于底面的平面切割一部分后得到的一个立体，其俯视图可能是（     ）。\n",
    "options": [],
    "images": [
      "assets/exam1/image2.png"
    ],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "D",
    "answer_letters": "D",
    "explanation": "正三棱锥被垂直底面的平面切去一部分后, 剩余立体顶视图仍为三角形, 顶角被切, 选 D.",
    "difficulty": 3,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "真题",
      "图形"
    ]
  },
  {
    "id": "exam1-040",
    "source": "exam1",
    "origin": "真题一（教师题库）",
    "type": "single",
    "subject": "图形推理",
    "kp": "KP-X13",
    "kp_name": "立体图形",
    "stem": "一个正四棱锥，被一个过底面中心且平行于一条侧棱的平面切割后，其截面图形可能为（     ）。\n",
    "options": [],
    "images": [
      "assets/exam1/image3.png"
    ],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "D 三角形",
    "answer_letters": "D",
    "explanation": "过正四棱锥底面中心且平行一条侧棱的平面, 截面与底面交于一条平行该侧棱投影的线, 截面为三角形.",
    "difficulty": 3,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "真题",
      "图形"
    ]
  },
  {
    "id": "exam1-041",
    "source": "exam1",
    "origin": "真题一（教师题库）",
    "type": "single",
    "subject": "图形推理",
    "kp": "KP-X12",
    "kp_name": "图形规律",
    "stem": "推演下列图片之间的规律，填入空白方框内最合适的选项（    ）。\n",
    "options": [],
    "images": [
      "assets/exam1/image4.png"
    ],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B",
    "answer_letters": "B",
    "explanation": "图1 中黄色逐层填充, 第 4 格应为最简形式即圆加黄方, 选 B.",
    "difficulty": 3,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "真题",
      "图形"
    ]
  },
  {
    "id": "exam1-042",
    "source": "exam1",
    "origin": "真题一（教师题库）",
    "type": "single",
    "subject": "图形推理",
    "kp": "KP-X13",
    "kp_name": "立体图形",
    "stem": "左边是给定纸盒的表面的展开图，其是由右边的（   ）折叠而成。\n",
    "options": [],
    "images": [
      "assets/exam1/image5.png"
    ],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A",
    "answer_letters": "A",
    "explanation": "展开图折成正方体后, 标记面相对位置与图 A 一致.",
    "difficulty": 3,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "真题",
      "图形"
    ]
  },
  {
    "id": "exam1-043",
    "source": "exam1",
    "origin": "真题一（教师题库）",
    "type": "single",
    "subject": "图形推理",
    "kp": "KP-X12",
    "kp_name": "图形规律",
    "stem": "推演下列图片之间的规律，填入空白方框内最合适的选项（   ）。\n",
    "options": [],
    "images": [
      "assets/exam1/image6.png"
    ],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "D",
    "answer_letters": "D",
    "explanation": "线条数 1→2→3, 第 4 格应有 3 条线. D 的 Y 形最符合.",
    "difficulty": 3,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "真题",
      "图形"
    ]
  },
  {
    "id": "exam1-044",
    "source": "exam1",
    "origin": "真题一（教师题库）",
    "type": "single",
    "subject": "图形推理",
    "kp": "KP-X13",
    "kp_name": "立体图形",
    "stem": "一个正方体，有三个面分别标记为L、M、N，其中M和N相对，N和L相邻。则其展开面为（   ）。\n",
    "options": [],
    "images": [
      "assets/exam1/image7.png"
    ],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "D",
    "answer_letters": "D",
    "explanation": "M 与 N 相对, N 与 L 相邻, 折叠后 D 的展开图符合此空间关系.",
    "difficulty": 3,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "真题",
      "图形"
    ]
  },
  {
    "id": "exam1-045",
    "source": "exam1",
    "origin": "真题一（教师题库）",
    "type": "single",
    "subject": "图形推理",
    "kp": "KP-X13",
    "kp_name": "立体图形",
    "stem": "两个不同直径的圆柱体垂直相交，俯视图可能（    ）。\n",
    "options": [],
    "images": [
      "assets/exam1/image8.png"
    ],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "D",
    "answer_letters": "D",
    "explanation": "俯视: 水平粗圆柱显矩形, 竖直细圆柱显圆. 圆位于矩形中部, 选 D.",
    "difficulty": 3,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "真题",
      "图形"
    ]
  }
];
if (typeof globalThis !== "undefined") globalThis.EXAM1_DATA = EXAM1_DATA;
