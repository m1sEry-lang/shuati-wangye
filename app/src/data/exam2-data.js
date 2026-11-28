/* exam2-data.js — 2026-11-28 知识点合并后重新映射 kp/kp_name */
const EXAM2_DATA = [
  {
    "id": "exam2-001",
    "source": "exam2",
    "origin": "真题二（照片转写）",
    "type": "fill",
    "subject": "数学基础",
    "kp": "KP-M03",
    "kp_name": "函数与图象",
    "stem": "函数 f(x)=ln(x+√(x²+1))，则 f(sinx)+f(sin(-x))=____。",
    "options": [],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "0",
    "answer_letters": "",
    "explanation": "f(-x)=ln(-x+√(x²+1))=-f(x)，f 为奇函数；sin(-x)=-sinx，故 f(sinx)+f(-sinx)=0。",
    "difficulty": 3,
    "confidence": "high",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam2-002",
    "source": "exam2",
    "origin": "真题二（照片转写）",
    "type": "fill",
    "subject": "数学基础",
    "kp": "KP-M03",
    "kp_name": "函数与导数",
    "stem": "极限 lim(n→∞)[1/(n²+n+1)+2/(n²+n+2)+…+n/(n²+n+n)] 的值为 1/____。",
    "options": [],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "2",
    "answer_letters": "",
    "explanation": "和≈(1+2+…+n)/n²=n(n+1)/2÷n²→1/2，故空白填 2。",
    "difficulty": 3,
    "confidence": "high",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam2-003",
    "source": "exam2",
    "origin": "真题二（照片转写）",
    "type": "fill",
    "subject": "物理",
    "kp": "KP-M24",
    "kp_name": "物理·热学",
    "stem": "卡诺热机工作在 500K 和 300K 之间，每次循环从高温热源吸热 2000J，循环效率为 ____ %。",
    "options": [],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "40",
    "answer_letters": "",
    "explanation": "η=1-T2/T1=1-300/500=40%，对外做功 800J（与题干一致）。",
    "difficulty": 3,
    "confidence": "high",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam2-004",
    "source": "exam2",
    "origin": "真题二（照片转写）",
    "type": "fill",
    "subject": "物理",
    "kp": "KP-M24",
    "kp_name": "物理常识",
    "stem": "光栅常数 d=1.2×10⁻⁶m，λ=500nm，该光栅的最高衍射级数为 ____。",
    "options": [],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "2",
    "answer_letters": "",
    "explanation": "由 d·sinθ=kλ，sinθ≤1 得 k≤d/λ=1.2×10⁻⁶/500×10⁻⁹=2.4，k 取整数，最高级数为 2。",
    "difficulty": 3,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam2-005",
    "source": "exam2",
    "origin": "真题二（照片转写）",
    "type": "multi",
    "subject": "常识判断",
    "kp": "KP-X15",
    "kp_name": "历史常识",
    "stem": "(多选) 下列关于春秋战国时期\"军事与战争\"的表述，符合史实的是（    ）。",
    "options": [
      "战国时期骑兵逐渐成为独立兵种，取代步兵成为战场主力，赵武灵王胡服骑射改革是骑兵发展的重要推动事件",
      "城濮之战中，晋文公\"退避三舍\"诱敌深入，最终击败楚军，确立晋国霸主地位，此战开创了\"兵者诡道也\"的战术思想",
      "桂陵之战中，孙膑采用\"围魏救赵\"战术，率军袭击魏国都城大梁，迫使庞涓回师救援，最终在桂陵大败魏军",
      "长平之战是秦赵两国决战，秦国任用白起为将，赵国起初以廉颇为帅，后换赵括导致惨败，此战加速了秦国统一进程"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "BCD",
    "answer_letters": "BCD",
    "explanation": "A 错在\"骑兵取代步兵成为战场主力\"，战国至秦汉步兵仍是战场主力；B、C、D 表述与史实相符（B 中\"兵者诡道\"出自《孙子兵法》，此战为诡道战术的早期战例）。",
    "difficulty": 3,
    "confidence": "medium",
    "defects": [
      "B 项\"兵者诡道也\"出自《孙子兵法》，与城濮之战年代不符，但按出题意图可能仍计为正确"
    ],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam2-006",
    "source": "exam2",
    "origin": "真题二（照片转写）",
    "type": "multi",
    "subject": "常识判断",
    "kp": "KP-X16",
    "kp_name": "地理常识",
    "stem": "(多选) 关于地球自转与公转的地理意义，下列说法正确的是（    ）。",
    "options": [
      "公转轨道为正圆形，因此日地距离全年恒定",
      "地球自转轴倾斜 23.5°是四季形成的直接原因",
      "自转速度由赤道向两极递减，极点处线速度为零",
      "地球自转产生昼夜更替，公转导致四季变化"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "CD",
    "answer_letters": "CD",
    "explanation": "A 错：公转轨道为椭圆，日地距离有近日点、远日点变化；B 错：四季形成的直接原因是太阳直射点的回归运动，黄赤交角（23.5°）是根本原因；C、D 正确。",
    "difficulty": 3,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam2-007",
    "source": "exam2",
    "origin": "真题二（照片转写）",
    "type": "multi",
    "subject": "言语理解",
    "kp": "KP-X02",
    "kp_name": "选词填空（含近义辨析）",
    "stem": "(多选) 下列词语中，与\"淡漠\"构成反义关系的是（    ）。",
    "options": [
      "热情",
      "热忱",
      "冷漠",
      "冷淡"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "AB",
    "answer_letters": "AB",
    "explanation": "\"淡漠\"意为冷淡、不热心；反义词为热情、热忱；冷漠、冷淡是近义词。",
    "difficulty": 3,
    "confidence": "high",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam2-008",
    "source": "exam2",
    "origin": "真题二（照片转写）",
    "type": "multi",
    "subject": "资料分析",
    "kp": "KP-X14",
    "kp_name": "资料分析",
    "stem": "(多选) 以下是某学校近三年不同年级（高一、高二、高三）学生参加课外辅导的比例(%)表格：高一 30/35/40，高二 45/50/55，高三 60/65/70（分别为第一年、第二年、第三年）。若基于该表格数据写一篇关于学段课外辅导情况分析的文章，以下哪些结论可作为文章观点之一？（    ）",
    "options": [
      "各年级学生参加课外辅导比例逐年上升，反映出学业竞争压力增大",
      "高一学生参加课外辅导比例增长幅度最大，表明其学习需求转变快",
      "高二学生参加课外辅导比例居各年级中，是学业发展的平衡阶段",
      "高三学生参加课外辅导比例最高，说明高考对学生影响巨大"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "AD",
    "answer_letters": "AD",
    "explanation": "表中三个年级每年均增加 5 个百分点，A 正确；绝对增幅均为 10 个百分点，B 的\"增长幅度最大\"不成立（仅相对增幅更高）；C 中\"平衡阶段\"缺乏数据支撑；高三比例最高（60%→70%），D 正确。",
    "difficulty": 4,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam2-009",
    "source": "exam2",
    "origin": "真题二（照片转写）",
    "type": "single",
    "subject": "图形推理",
    "kp": "KP-X12",
    "kp_name": "图形规律",
    "stem": "推演下列图片之间的规律，填入空白方框内最合适的选项（    ）。[序列：一、了、□、丰]",
    "options": [
      "干",
      "好",
      "天",
      "夫"
    ],
    "images": [
      "assets/exam2/q09_seq.png"
    ],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A",
    "answer_letters": "A",
    "explanation": "按笔画数递增：一(1画)、了(2画)、□(3画)、丰(4画)。选项中只有\"干\"为 3 画。",
    "difficulty": 3,
    "confidence": "high",
    "defects": [],
    "tags": [
      "真题",
      "图形"
    ]
  },
  {
    "id": "exam2-010",
    "source": "exam2",
    "origin": "真题二（照片转写）",
    "type": "single",
    "subject": "言语理解",
    "kp": "KP-X04",
    "kp_name": "语句衔接",
    "stem": "农业现代化不仅是\"机器替代人力\"的技术升级，更是\"生产方式与经营理念\"的系统性变革。在传统小农经济模式下，农民分散经营、抗风险能力弱，难以适应市场需求变化。而现代农业强调规模化种植、集约化管理、品牌化运营，（    ）。例如，某地通过\"合作社+农户\"模式，整合零散土地资源，统一开展病虫害防治、农产品溯源，既降低了生产成本，又让农产品卖出了更高价格，实现了\"小农户与大市场的有效衔接\"。填入括号部分最恰当的一项是（    ）。",
    "options": [
      "目的是通过产业链延伸实现农业价值最大化",
      "这意味着农民角色需从\"生产者\"转向\"经营者\"",
      "其核心是通过资源整合提升农业的市场竞争力",
      "关键在于打破传统小农经济的分散化格局"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "C",
    "answer_letters": "C",
    "explanation": "空格后紧接\"整合零散土地资源……降低生产成本、卖出更高价格\"的例证，C 项\"通过资源整合提升市场竞争力\"与例证直接呼应，承上启下最紧密；A 项\"产业链延伸\"、B 项\"角色转变\"文段未涉及，D 项只强调\"打破分散\"，未涵盖整合后的效果。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam2-011",
    "source": "exam2",
    "origin": "真题二（照片转写）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M17",
    "kp_name": "容斥原理",
    "stem": "某班学生参加语文、数学、英语三科竞赛，参加语文的有 32 人，参加数学的有 35 人，参加英语的有 36 人，同时参加语文和数学的有 16 人，同时参加数学和英语的有 18 人，同时参加语文和英语的有 14 人，三科都参加的有 8 人。该班参加竞赛的总人数是（    ）。",
    "options": [
      "63",
      "71",
      "74",
      "68"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "63",
    "answer_letters": "A",
    "explanation": "容斥原理：32+35+36−16−18−14+8=63（人）。原卷 A 项印作 65，与任何算法都对不上（若英语为 38 人才得 65），判为选项印刷错误，已按计算值更正为 63。",
    "difficulty": 3,
    "confidence": "high",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam2-012",
    "source": "exam2",
    "origin": "真题二（照片转写）",
    "type": "single",
    "subject": "图形推理",
    "kp": "KP-X13",
    "kp_name": "立体图形",
    "stem": "正四面体 ABCD（四个面均为正三角形），棱 AB 的中点标记 M、棱 CD 的中点标记 N，平面经过 M、N 两点且与棱 AC、BD 相交，平面与正四面体形成的截面如图。下列选项中与截面形状一致的是（    ）。",
    "options": [
      "正三角形",
      "菱形",
      "长方形",
      "梯形"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B",
    "answer_letters": "B",
    "explanation": "截面四顶点为 AB、AC、CD、BD 的中点。由中位线：MP∥NQ 且 PN∥MQ，是平行四边形；又各边分别等于正四面体棱长的一半，四边相等，故为菱形（该平面过对棱中点时实为正方形，正方形是特殊菱形）。",
    "difficulty": 3,
    "confidence": "medium",
    "defects": [
      "题干\"与棱 AC、BD 相交\"未指明交点位置，按图示过中点理解；严格说该截面为正方形，选项无\"正方形\""
    ],
    "tags": [
      "真题",
      "图形"
    ]
  },
  {
    "id": "exam2-013",
    "source": "exam2",
    "origin": "真题二（照片转写）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M13",
    "kp_name": "行程问题",
    "stem": "甲、乙两人在 400 米的环形跑道上进行校园招聘体能测试，甲的速度是每秒 6 米，乙的速度是每秒 4 米。两人同时从同一地点出发，同向而行，甲第 3 次追上乙时，甲跑的总路程是（    ）米。",
    "options": [
      "3600",
      "2000",
      "1800",
      "2200"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A",
    "answer_letters": "A",
    "explanation": "追及一次需多跑 400 米，速度差 2 m/s，第 3 次追上用时 3×400÷2=600 s，甲跑 6×600=3600 m。",
    "difficulty": 3,
    "confidence": "high",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam2-014",
    "source": "exam2",
    "origin": "真题二（照片转写）",
    "type": "single",
    "subject": "判断推理",
    "kp": "KP-X08",
    "kp_name": "类比推理",
    "stem": "瑕不掩瑜 之于 白璧微瑕 相当于 瑕瑜互见 之于（    ）",
    "options": [
      "乏善可陈",
      "优劣参半",
      "尽善尽美",
      "美中不足"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B",
    "answer_letters": "B",
    "explanation": "瑕不掩瑜与白璧微瑕都表达\"有瑕疵但整体好\"，为近义关系；瑕瑜互见与优劣参半同样为近义关系（优缺点并存）。",
    "difficulty": 3,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam2-015",
    "source": "exam2",
    "origin": "真题二（照片转写）",
    "type": "single",
    "subject": "言语理解",
    "kp": "KP-X02",
    "kp_name": "选词填空",
    "stem": "他的演讲____，深入浅出，让听众们在轻松愉快的氛围中接受了深刻的教育。",
    "options": [
      "饶有风趣",
      "趣味盎然",
      "妙趣横生",
      "谈笑风生"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "C",
    "answer_letters": "C",
    "explanation": "\"妙趣横生\"形容讲话或文章充满美妙情趣，与\"演讲\"搭配且与\"深入浅出\"呼应最恰当；\"谈笑风生\"侧重谈话谈笑，\"趣味盎然\"多形容景象、文章。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam2-016",
    "source": "exam2",
    "origin": "真题二（照片转写）",
    "type": "single",
    "subject": "言语理解",
    "kp": "KP-X05",
    "kp_name": "片段阅读·主旨",
    "stem": "教育是人类进步的阶梯，是点亮心灵的火炬。它宛如一座灯塔，在知识的海洋中为学子指引方向。优质的教育，不仅传授知识，更培养品德和能力。从启蒙的基础教育到高等教育，每个阶段都是成长的关键。教师如同辛勤的园丁，精心呵护着每一株幼苗。在课堂上，思维的火花碰撞，新的理念传播。教育资源的公平分配，让更多人有就会改变命运。无论是偏远山区还是繁华都市，教育都在发挥着神奇的作用，让希望的种子生根发芽，为社会的发展输送源源不断的动力。最适合做这段文字的标题是（    ）。",
    "options": [
      "教育之光，照亮未来之路",
      "教育不仅传授知识，更培养品德和能力",
      "教育为社会的发展输送动力",
      "教育发挥着神奇的作用"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A",
    "answer_letters": "A",
    "explanation": "文段围绕教育的整体作用展开（灯塔、园丁、公平、输送动力），A 项概括全面且贴合全文主旨；B、C、D 均只对应文段局部内容。",
    "difficulty": 2,
    "confidence": "high",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam2-017",
    "source": "exam2",
    "origin": "真题二（照片转写）",
    "type": "single",
    "subject": "言语理解",
    "kp": "KP-X02",
    "kp_name": "选词填空",
    "stem": "优秀传统文化承载的是华夏民族继往开来的底气与毅力。应该通过年轻人（    ）的方式让优秀传统文化\"破壁\"，使越来越多的年轻人喜欢传统文化、礼敬传统文化，进而愿意投身到传播传统文化的行列中去。",
    "options": [
      "脍炙人口",
      "喜闻乐见",
      "雅俗共赏",
      "薪火相传"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B",
    "answer_letters": "B",
    "explanation": "\"喜闻乐见\"指喜欢听、乐意看，\"年轻人喜闻乐见的方式\"是固定搭配；脍炙人口多形容诗文，雅俗共赏侧重雅俗都能欣赏，薪火相传指技艺代代相传。",
    "difficulty": 2,
    "confidence": "high",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam2-018",
    "source": "exam2",
    "origin": "真题二（照片转写）",
    "type": "single",
    "subject": "言语理解",
    "kp": "KP-X05",
    "kp_name": "片段阅读·主旨",
    "stem": "近年来，一些影视作品带火了不少传统村落，吸引很多人前去打卡。传统村落进入公共场域，并非坏事——让更多人了解传统村落，走进传统村落，感受传统村落的特点，体会兴于此的一些非遗，更激发人们的保护自觉，也能更好地弘扬传统文化。下列与这段文字表达的意思最恰当的一项是（    ）。",
    "options": [
      "保护历史建筑，不仅不会影响乡村发展，还能够提升传统村落的魅力",
      "积极守护好一方水土一方人，要保护传统村落，还原村容村貌，可以牺牲便利性",
      "要从以人为本的视角出发，注重倾听广大游客真实反馈及诉求",
      "既然要保护传统村落，更需要把传统村落自身资源放在首位，而不需要加入现代元素"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A",
    "answer_letters": "A",
    "explanation": "文段主旨是传统村落进入公众视野\"并非坏事\"，反而能激发保护自觉、弘扬文化，与 A 项\"不会影响发展、还能提升魅力\"一致；B、C、D 均为文段未涉及或无中生有的推断。",
    "difficulty": 2,
    "confidence": "medium",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam2-019",
    "source": "exam2",
    "origin": "真题二（照片转写）",
    "type": "single",
    "subject": "言语理解",
    "kp": "KP-X03",
    "kp_name": "病句与语法",
    "stem": "\"且乐生前一杯酒，何须身后千载名\"的意思是：选择享受生前的一杯酒的快乐，不需要追逐身后千年的名声，诗句之间体现了（    ）的句式关系。",
    "options": [
      "对比",
      "递进",
      "因果",
      "选择"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "D",
    "answer_letters": "D",
    "explanation": "\"且……何须……\"表示在两者之间做出取舍：宁可享受当下之乐，不必追求身后虚名，属选择关系。",
    "difficulty": 2,
    "confidence": "high",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam2-020",
    "source": "exam2",
    "origin": "真题二（照片转写）",
    "type": "single",
    "subject": "言语理解",
    "kp": "KP-X05",
    "kp_name": "片段阅读·主旨",
    "stem": "科学技术的发展加速了生产、贸易和消费的跨国化，从而最终导致民族国家的某些功能性变化。但是，在分析这一过程时应该防止过分地夸大民族国家的衰亡。事实上，全球化的经济过程仍然是以民族国家体系作为其政治保障的。这段文字作者最有可能认同（    ）：",
    "options": [
      "民族国家正在以积极的姿态干预经济过程",
      "民族国家在全球化过程中仍具有重要作用",
      "民族国家全面地介入当代世界的社会关系",
      "科学技术的发展使民族国家走向衰亡"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B",
    "answer_letters": "B",
    "explanation": "作者强调不应夸大民族国家的衰亡，全球化经济仍以民族国家体系为政治保障，即民族国家仍有重要作用。D 是作者反对的观点。",
    "difficulty": 2,
    "confidence": "high",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam2-021",
    "source": "exam2",
    "origin": "真题二（照片转写）",
    "type": "single",
    "subject": "言语理解",
    "kp": "KP-X04",
    "kp_name": "语句衔接",
    "stem": "某城市为推动绿色出行，在市区新建了 100 公里自行车专用道，设置物理隔离护栏与交通指示牌，同时推出\"自行车+公交\"换乘优惠，市民骑行至公交站可凭骑行记录减免公交车费，还通过 APP 实时更新自行车道拥堵情况与公交到站信息。然而，运行 3 个月后发现，自行车专用道使用率不足 40%，部分市民反映专用道部分路段被机动车占用、\"换乘优惠流程繁琐\"。____。比如，交管部门可加强专用道巡查，处罚占道机动车；交通部门可简化优惠兑换流程，实现骑行记录与公交系统自动对接。填入横线处最恰当的句子是（    ）。",
    "options": [
      "解决这些问题需要多部门协同采取措施",
      "专用道被占用是影响使用率的主要原因",
      "市民对绿色出行优惠政策的知晓率较低",
      "这些问题导致绿色出行推动效果未达预期"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A",
    "answer_letters": "A",
    "explanation": "横线后以\"比如\"列举交管部门、交通部门分别采取的措施，说明需要多部门协同解决，A 项为总起句最恰当。",
    "difficulty": 2,
    "confidence": "high",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam2-022",
    "source": "exam2",
    "origin": "真题二（照片转写）",
    "type": "single",
    "subject": "言语理解",
    "kp": "KP-X04",
    "kp_name": "语句衔接",
    "stem": "近年来，农村电商直播成为助农新方式，农户通过直播展示农产品生长过程，如园采摘、茶园采茶，实时回答网友关于\"农药使用\"\"发货时效\"的疑问，采用\"直播间下单立减 10 元\"\"满 200 元包邮\"的促销方式。但部分农户直播效果不佳，原因在于缺乏专业直播设备（画面模糊、声音嘈杂）、不懂直播话术（无法突出农产品卖点）、物流合作不稳定（发货延迟导致差评）。接下来最可能讲述的内容是（    ）。",
    "options": [
      "农产品在直播中的包装与展示技巧",
      "城市电商直播与农村电商直播的差异",
      "农村电商直播的发展历程与现状",
      "如何帮助农户解决直播设备、话术与物流问题"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "D",
    "answer_letters": "D",
    "explanation": "文段末句列举了三类问题（设备、话术、物流），下文应顺承提出解决办法，D 项直接对应。",
    "difficulty": 2,
    "confidence": "high",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam2-023",
    "source": "exam2",
    "origin": "真题二（照片转写）",
    "type": "single",
    "subject": "判断推理",
    "kp": "KP-X11",
    "kp_name": "假言与朴素逻辑",
    "stem": "如果甲穿黑色正装，那么乙、丙、丁将一起穿黑色正装。若上述内容为真，则下列（    ）也为真。",
    "options": [
      "若丙没穿黑色正装，那么甲和丁不会都穿黑色正装",
      "若甲没穿黑色正装，那么乙、丙、丁三人都没穿黑色正装",
      "若乙、丙、丁三人都穿了黑色正装，那么甲也穿了黑色正装",
      "若甲没穿黑色正装，那么乙、丙、丁三人中至少有一人没穿黑色正装"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A",
    "answer_letters": "A",
    "explanation": "题干：甲→(乙∧丙∧丁)。逆否：¬乙∨¬丙∨¬丁→¬甲。A 项由 ¬丙 推出 ¬甲，故\"甲和丁不会都穿\"成立；B、D 是逆命题的否定式，C 是逆命题，均不必然成立。",
    "difficulty": 3,
    "confidence": "high",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam2-024",
    "source": "exam2",
    "origin": "真题二（照片转写）",
    "type": "single",
    "subject": "图形推理",
    "kp": "KP-X12",
    "kp_name": "图形规律",
    "stem": "下列选项中在空白处最符合规律的一项是（    ）。[第一组：4 个实心圆→左上、右下变白→右上、左下变白；第二组：含两条对角线+十字中线+左上角小折线的正方形→只剩十字中线+一条对角线→?]",
    "options": [
      "一条对角线（左上—右下）+ 左上角小折线",
      "十字中线+右上象限短对角线",
      "竖中线+左侧折线+右半两条斜线（K 形）",
      "竖中线+左上—右下对角线+右上短线+左上小横线"
    ],
    "images": [
      "assets/exam2/q24_seq1.png",
      "assets/exam2/q24_seq2.png"
    ],
    "option_images": [
      "assets/exam2/q24_A.png",
      "assets/exam2/q24_B.png",
      "assets/exam2/q24_C.png",
      "assets/exam2/q24_D.png"
    ],
    "material": null,
    "material_title": null,
    "answer": "D",
    "answer_letters": "D",
    "explanation": "两段式图形推理：第一组的规律是元素沿对角线交替变换；类比到第二组，第三图应保留十字结构的一条中线并让对角线换向（左上—右下），同时保留图 1 中的小折线特征，D 项最符合。",
    "difficulty": 3,
    "confidence": "low",
    "defects": [
      "图形规律不唯一，选项判读受扫描质量影响，需以原卷核对"
    ],
    "tags": [
      "真题",
      "图形"
    ]
  },
  {
    "id": "exam2-025",
    "source": "exam2",
    "origin": "真题二（照片转写）",
    "type": "single",
    "subject": "图形推理",
    "kp": "KP-X12",
    "kp_name": "图形规律",
    "stem": "下列选项中在空白处最符合规律的一项是（    ）。",
    "options": [
      "正方形内两斜线自中心分别指向右上角、右下角",
      "正方形内一条水平线段（中心→右边中点）",
      "正方形内水平线段（左边中点→中心）加中心→右上角斜线",
      "正方形内一条斜线（中心→右上角）"
    ],
    "images": [
      "assets/exam2/q25_seq.png"
    ],
    "option_images": [
      "assets/exam2/q25_A.png",
      "assets/exam2/q25_B.png",
      "assets/exam2/q25_C.png",
      "assets/exam2/q25_D.svg"
    ],
    "material": null,
    "material_title": null,
    "answer": "B",
    "answer_letters": "B",
    "explanation": "把每幅图看成从中心发出的两条线段：一条端点每次顺时针转 90°（右中点→下中点→左中点→上中点→右中点），另一条每次逆时针转 45°（左中点→左下角→下中点→右下角→右中点）。第 5 幅两臂重合在右中点，得到一条中心指向右边中点的水平线段，选 B。",
    "difficulty": 3,
    "confidence": "medium",
    "defects": [
      "图形规律为推断，需以原卷核对"
    ],
    "tags": [
      "真题",
      "图形"
    ]
  },
  {
    "id": "exam2-026",
    "source": "exam2",
    "origin": "真题二（照片转写）",
    "type": "single",
    "subject": "言语理解",
    "kp": "KP-X05",
    "kp_name": "片段阅读·主旨",
    "stem": "某科技公司为提升产品用户粘性，对产品功能进行了优化。优化包括：增加“用户个性化推荐”功能，根据用户使用记录推送相关内容（如视频 APP 推送偏好类型的视频）；添加“好友互动”模块，支持用户分享产品使用体验、发起共同任务（如学习 APP 发起团队打卡）；优化“客服响应”机制，用户反馈问题后 10 分钟内响应，24 小时内给出解决方案。优化后，用户日均使用时长从 30 分钟增加至 55 分钟，月活跃用户数增长 30%。作者通过这段文字想表达的是（    ）。",
    "options": [
      "个性化推荐是提升用户粘性的关键功能",
      "快速客服响应能提升用户对产品的满意度",
      "科技公司通过多方面功能优化提升产品用户粘性",
      "好友互动模块能有效增加用户的使用时长"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "C",
    "answer_letters": "C",
    "explanation": "文段先总述“为提升用户粘性进行功能优化”，再并列列举三项优化措施及其效果，主旨是“多方面优化提升粘性”。A、B、D 都只概括其中一项措施，以偏概全。",
    "difficulty": 2,
    "confidence": "high",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam2-027",
    "source": "exam2",
    "origin": "真题二（照片转写）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M06",
    "kp_name": "数字推理",
    "stem": "推演下列分式数列之间的规律，填入最为符合的一项：4/6，6/9，8/12，10/15，（    ）。",
    "options": [
      "14/20",
      "14/18",
      "12/20",
      "12/18"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "12/18",
    "answer_letters": "D",
    "explanation": "分子 4、6、8、10 依次 +2，下一项为 12；分母 6、9、12、15 依次 +3，下一项为 18；各项恒等于 2/3。原卷 D 项印作 12/16，与规律不符，判为印刷错误，已更正为 12/18。",
    "difficulty": 3,
    "confidence": "high",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam2-028",
    "source": "exam2",
    "origin": "真题二（照片转写）",
    "type": "single",
    "subject": "判断推理",
    "kp": "KP-X07",
    "kp_name": "定义判断",
    "stem": "在人类丰富而复杂的思维活动中，那些具体可感、形象生动的联想比起那些单纯的、抽象的、理性的联想更能产生移情作用。在诗歌创作中，诗人为了突出某种强烈的感情，有意识地赋予客观事物一些与自己的感情相一致、但实际上并不存在的特性，这样的修辞手法叫做移情。根据上述定义，下列诗句不属于移情的是（    ）。",
    "options": [
      "转朱阁，低绮户，照无眠，不应有恨，何事长向别时圆",
      "露从今夜白，月是故乡明",
      "两个黄鹂鸣翠柳，一行白鹭上青天",
      "感时花溅泪，恨别鸟惊心"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "C",
    "answer_letters": "C",
    "explanation": "A 项埋怨月亮“何事长向别时圆”，把人的离愁赋予月；B 项“月是故乡明”赋予月实际不存在的“故乡明”特性；D 项“花溅泪、鸟惊心”把人的感时恨别之情移到花鸟。三项都是移情。C 项只是客观描写黄鹂、白鹭的春日景象，没有赋予景物人的情感，不属于移情。",
    "difficulty": 3,
    "confidence": "high",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam2-029",
    "source": "exam2",
    "origin": "真题二（照片转写）",
    "type": "single",
    "subject": "判断推理",
    "kp": "KP-X09",
    "kp_name": "前提假设",
    "stem": "自行车制造商的技术保守主义反映了他们试图满足的需求类型。唯一对创新真正感兴趣并愿意为此付费的骑自行车的人是自行车赛车手。因此，自行车技术的创新受到当局为自行车比赛竞争目的所接受的标准的限制。以下哪一项是得出上述结论所做的假设？（    ）",
    "options": [
      "高性能自行车更有可能因小作坊开发的技术创新而得到改进，而不是因大型制造企业开发的技术创新而得到改进",
      "自行车制造商的技术保守主义主要源于他们希望生产一种无需改变就能适应不同国家市场的产品",
      "自行车赛车手不会对官方认可的竞赛标准之外的创新产生强烈需求",
      "除非高性能竞赛自行车的市场扩大，否则廉价传统自行车的市场无法扩大"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "C",
    "answer_letters": "C",
    "explanation": "论证链条：只有赛车手愿为创新付费→厂商只需满足赛车手的需求→创新被竞赛标准限制。缺环在于赛车手的需求是否限于官方标准之内；若赛车手对标准之外的创新有强烈需求，厂商就会突破标准，结论不成立。故 C 是必要假设。A、B、D 讨论的是创新来源、保守主义成因和市场规模，与结论推理无关。",
    "difficulty": 3,
    "confidence": "high",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam2-030",
    "source": "exam2",
    "origin": "真题二（照片转写）",
    "type": "single",
    "subject": "判断推理",
    "kp": "KP-X09",
    "kp_name": "前提假设",
    "stem": "某研究团队创建了一种无创脑电图（EEG）传感器，并将其安装在可长时间舒适佩戴的虚拟现实（VR）设备中。无创脑电图传感器可测量沉浸式 VR 交互过程中大脑对压力源反应的脑电波。因此，这一设备可用于帮助抑郁症患者提前发现焦虑倾向。上述论证的成立需补充下列哪项作为前提？（    ）",
    "options": [
      "这一研究成果若应用于机器人交付网络，将成为迄今为止关于人机交互的最大规模的研究试验",
      "焦虑会使大脑产生压迫与刺激，因此具有焦虑倾向的人对于压力反应的脑电波与正常人不同",
      "无创脑电图传感器在与 VR 交互的过程中，能够使用飞行模拟器测量飞行员的注意力或精神压力",
      "现在医学领域的技术较为成熟，可以治愈那些有焦虑倾向的潜在抑郁症患者，使其免于患病"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B",
    "answer_letters": "B",
    "explanation": "论据是“设备能测出大脑对压力反应的脑电波”，结论是“能帮抑郁症患者提前发现焦虑倾向”。缺环在于脑电波差异是否与焦虑倾向挂钩；B 指出有焦虑倾向者压力脑电波与正常人不同，才能由脑电波推断焦虑倾向。A、C、D 分别谈应用规模、飞行模拟和治愈手段，均与推理无关。",
    "difficulty": 3,
    "confidence": "high",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam2-031",
    "source": "exam2",
    "origin": "真题二（照片转写）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M23",
    "kp_name": "概率与统计",
    "stem": "某学生在文具袋中放入 5 支红色钢笔、3 支蓝色钢笔和 2 支黑色钢笔，随机抽出 1 支钢笔，抽到非红色钢笔的概率是（    ）。",
    "options": [
      "0.5",
      "0.6",
      "0.8",
      "0.3"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A",
    "answer_letters": "A",
    "explanation": "总数 5+3+2=10 支，非红色 3+2=5 支，概率 5/10=0.5。",
    "difficulty": 3,
    "confidence": "high",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam2-032",
    "source": "exam2",
    "origin": "真题二（照片转写）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M09",
    "kp_name": "数列",
    "stem": "已知数列{aₙ}满足 a₁=1，a₂=4，a₃=9，a₄=16，且 aₙ₊₁−aₙ=2n+1（n≥4），该数列的第 6 项 a₆ 的值是（    ）。",
    "options": [
      "36",
      "81",
      "49",
      "64"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A",
    "answer_letters": "A",
    "explanation": "a₅=a₄+(2×4+1)=16+9=25，a₆=a₅+(2×5+1)=25+11=36。数列即平方数 1,4,9,16,25,36。",
    "difficulty": 3,
    "confidence": "high",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam2-033",
    "source": "exam2",
    "origin": "真题二（照片转写）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M20",
    "kp_name": "比例与增长率",
    "stem": "某农场养了 25 只兔子，一周之内能吃掉 35 斤饲料，按照这样的食量，450 只兔子在同样时间内需吃掉饲料（    ）斤。",
    "options": [
      "650",
      "610",
      "670",
      "630"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "D",
    "answer_letters": "D",
    "explanation": "每只兔子每周吃 35÷25=1.4 斤，450 只需 1.4×450=630 斤。也可用比例 25:35=450:x，x=35×450÷25=630。",
    "difficulty": 3,
    "confidence": "high",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam2-034",
    "source": "exam2",
    "origin": "真题二（照片转写）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M13",
    "kp_name": "行程问题",
    "stem": "两列火车甲和乙在铁路上相向行驶。甲列车的长度为 145 米，乙列车的长度为 611 米。它们的速度分别为 23 米/秒和 19 米/秒。请问，从两列火车相遇到完全分离所需的时间是多少秒？（    ）",
    "options": [
      "20",
      "19",
      "18",
      "17"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "C",
    "answer_letters": "C",
    "explanation": "相向而行，相对速度 23+19=42 米/秒，需要走完两车长度之和 145+611=756 米，时间 756÷42=18 秒。",
    "difficulty": 3,
    "confidence": "high",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam2-035",
    "source": "exam2",
    "origin": "真题二（照片转写）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M14",
    "kp_name": "流水行船",
    "stem": "两艘船甲和乙分别从河流的上下游 A、B 两地同时出发，并以匀速相向而行。甲船的速度是乙船速度的 1/3。两船航行了 18 小时后在河中相遇，并在相遇后继续以原速前进。请问，甲船比乙船晚几个小时到达各自的目的地？（    ）",
    "options": [
      "48",
      "46",
      "49",
      "47"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A",
    "answer_letters": "A",
    "explanation": "设乙速为 3v、甲速为 v。相遇时甲行 18v、乙行 54v，全程 72v。相遇后甲还剩 54v，需 54v÷v=54 小时；乙还剩 18v，需 18v÷3v=6 小时。甲比乙晚 54−6=48 小时。",
    "difficulty": 3,
    "confidence": "high",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam2-036",
    "source": "exam2",
    "origin": "真题二（照片转写）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M18",
    "kp_name": "利润与折扣",
    "stem": "甲在网上购买了一批 40 元/片的瓷砖，送货上门费用为 900 元，铺设过程中有部分瓷砖损耗。未损耗的瓷砖实际使用 126 片，剩余的 12 片以原价的 7 折转售给邻居，最终总花费为 6564 元。该批瓷砖的铺设损耗率为多少？（    ）",
    "options": [
      "9.5%",
      "6.5%",
      "8%",
      "7%"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "C",
    "answer_letters": "C",
    "explanation": "设购进 n 片。总支出 40n+900，转售收入 12×40×0.7=336，故 40n+900−336=6564，得 n=150。损耗数 =150−126−12=12，损耗率 12÷150=8%。",
    "difficulty": 3,
    "confidence": "high",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam2-037",
    "source": "exam2",
    "origin": "真题二（照片转写）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M16",
    "kp_name": "和差倍与盈亏（含鸡兔同笼）",
    "stem": "一个笼子里有鸡和兔共 57 只，它们的脚一共有 172 只，请问鸡和兔各有多少只？（    ）",
    "options": [
      "鸡 28 只，兔 29 只",
      "鸡 26 只，兔 28 只",
      "鸡 22 只，兔 26 只",
      "鸡 24 只，兔 27 只"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "A",
    "answer_letters": "A",
    "explanation": "设兔 x 只，则鸡 57−x 只，4x+2(57−x)=172，解得 x=29，鸡 28 只。验证：28+29=57，脚 56+116=172。",
    "difficulty": 3,
    "confidence": "high",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam2-038",
    "source": "exam2",
    "origin": "真题二（照片转写）",
    "type": "single",
    "subject": "数量关系",
    "kp": "KP-M18",
    "kp_name": "利润与折扣",
    "stem": "某水果店以每千克 8 元的价格购进一批橙子，售价为每千克 12 元，卖出大部分后，剩余的 20 千克以每千克 10 元的价格售完，全部售后共获利 600 元。该水果店购进的橙子总重量是（    ）千克。",
    "options": [
      "200",
      "160",
      "180",
      "220"
    ],
    "images": [],
    "option_images": [],
    "material": null,
    "material_title": null,
    "answer": "B",
    "answer_letters": "B",
    "explanation": "设总重 n 千克。收入 12(n−20)+10×20=12n−40，成本 8n，利润 4n−40=600，解得 n=160。",
    "difficulty": 3,
    "confidence": "high",
    "defects": [],
    "tags": [
      "真题"
    ]
  },
  {
    "id": "exam2-039",
    "source": "exam2",
    "origin": "真题二（照片转写）",
    "type": "single",
    "subject": "图形推理",
    "kp": "KP-X12",
    "kp_name": "图形规律",
    "stem": "推演下列图片之间的规律，填入空白方框内最合适的选项（    ）。",
    "options": [
      "只有一条斜直线，无曲线",
      "一条短斜直线 + 两条相交弧线",
      "两条平行斜直线，无曲线",
      "一条长斜直线 + 三条曲线"
    ],
    "images": [
      "assets/exam2/q39_seq.png"
    ],
    "option_images": [
      "assets/exam2/q39_A.png",
      "assets/exam2/q39_B.png",
      "assets/exam2/q39_C.png",
      "assets/exam2/q39_D.png"
    ],
    "material": null,
    "material_title": null,
    "answer": "B",
    "answer_letters": "B",
    "explanation": "前三幅图均由 1 条直线和 2 条曲线组成（图 1 的 S 形由上下两段弧线接成），即“曲直混合、2 条曲线、1 条直线”。A、C 没有曲线，D 有 3 条曲线，只有 B 是 1 条直线 + 2 条曲线。",
    "difficulty": 3,
    "confidence": "medium",
    "defects": [
      "扫描图较模糊，曲线计数需以原卷核对"
    ],
    "tags": [
      "真题",
      "图形"
    ]
  },
  {
    "id": "exam2-040",
    "source": "exam2",
    "origin": "真题二（照片转写）",
    "type": "single",
    "subject": "图形推理",
    "kp": "KP-X13",
    "kp_name": "立体图形",
    "stem": "一个正五棱柱被一个平面切割后，其切面图形不可能是（    ）。",
    "options": [
      "平行四边形",
      "三角形",
      "梯形",
      "矩形"
    ],
    "images": [
      "assets/exam2/q40_stem.png"
    ],
    "option_images": [
      "assets/exam2/q40_A.png",
      "assets/exam2/q40_B.png",
      "assets/exam2/q40_C.png",
      "assets/exam2/q40_D.png"
    ],
    "material": null,
    "material_title": null,
    "answer": "A",
    "answer_letters": "A",
    "explanation": "正五棱柱的截面：平行于底面切得正五边形；竖直切得矩形；切去一个顶点得三角形；斜切上下两个底面得梯形（两条底边平行、另两边在侧面上，五棱柱侧面互不平行，故另两边不平行）。平行四边形要求两组对边分别平行，而五棱柱没有互相平行的侧面，只有当截面为竖直面时两条侧边才平行，此时必为矩形。因此非矩形的平行四边形不可能。",
    "difficulty": 3,
    "confidence": "high",
    "defects": [],
    "tags": [
      "真题",
      "图形"
    ]
  },
  {
    "id": "exam2-041",
    "source": "exam2",
    "origin": "真题二（照片转写）",
    "type": "single",
    "subject": "图形推理",
    "kp": "KP-X13",
    "kp_name": "立体图形",
    "stem": "一个正四棱锥被平行于底面的一个平面切割，则剩余立体的俯视图可能为（    ）。",
    "options": [
      "外方内套同心小方，四角以短斜线相连，小方内无其他线条",
      "外方内套小方，外方两条对角线贯通至中心（X 形）",
      "外方内套偏上的小方，四周以斜线相连，呈透视图样式",
      "外方内只有一个三角形"
    ],
    "images": [
      "assets/exam2/q41_stem.png"
    ],
    "option_images": [
      "assets/exam2/q41_A.png",
      "assets/exam2/q41_B.png",
      "assets/exam2/q41_C.png",
      "assets/exam2/q41_D.png"
    ],
    "material": null,
    "material_title": null,
    "answer": "A",
    "answer_letters": "A",
    "explanation": "正四棱锥被平行于底面的平面截去顶部后，剩余部分是正四棱台：俯视时看到下底大正方形、上底小正方形，以及四条侧棱的投影（连接内外对应角，落在对角线上），上底面内没有对角线，A 正确。B 多出贯通外方的两条对角线（棱台上底面内不应有线条）；C 是透视图而非俯视图；D 只有一个三角形，既不是棱台也不是小棱锥的俯视图。",
    "difficulty": 3,
    "confidence": "high",
    "defects": [],
    "tags": [
      "真题",
      "图形"
    ]
  },
  {
    "id": "exam2-042",
    "source": "exam2",
    "origin": "真题二（照片转写）",
    "type": "single",
    "subject": "图形推理",
    "kp": "KP-X13",
    "kp_name": "立体图形",
    "stem": "一个正方体，有三个面分别标记为 L、M、N，其中 M 和 N 相对，N 和 L 相邻。则其展开图为（    ）。",
    "options": [
      "下排四格依次为 M、空白、N、L，N 上方再叠两格",
      "竖排三格自上而下为 M、N、L，N 左侧接一格、右侧接两格（横排共四格）",
      "横排四格依次为 L、空白、N、空白，N 上方一格、下方为 M",
      "横排四格依次为 空白、M、L、N，N 上方、下方各接一格"
    ],
    "images": [
      "assets/exam2/q42_stem.png"
    ],
    "option_images": [
      "assets/exam2/q42_A.png",
      "assets/exam2/q42_B.png",
      "assets/exam2/q42_C.png",
      "assets/exam2/q42_D.png"
    ],
    "material": null,
    "material_title": null,
    "answer": "D",
    "answer_letters": "D",
    "explanation": "四连排中第 1 与第 3、第 2 与第 4 格折后相对。A：M、N 相对且 L 邻 N，但 N 上方叠两格，第二格折后落到 M 所在的面，与 M 重叠且缺一面，是无效展开图。B：M 在 N 正上方，M 与 N 相邻，与“M、N 相对”矛盾。C：L 是第 1 格、N 是第 3 格，L 与 N 成相对面，与“N、L 相邻”矛盾；且 M 在 N 正下方，M 与 N 相邻，也与条件矛盾。D：四连排中 M（第 2）与 N（第 4）相对，L（第 3）与 N 相邻，N 上下两格分别为顶面和底面，六面齐全；小图所示 M、L 相邻也在 D 中成立。",
    "difficulty": 3,
    "confidence": "high",
    "defects": [],
    "tags": [
      "真题",
      "图形"
    ]
  },
  {
    "id": "exam2-043",
    "source": "exam2",
    "origin": "真题二（照片转写）",
    "type": "single",
    "subject": "图形推理",
    "kp": "KP-X13",
    "kp_name": "立体图形",
    "stem": "观察下面的立体图形，选出正确的答案，从 B 面看到的图形（    ）。",
    "options": [
      "下排 4 格、上排中部 2 格，下排右侧缺一条分隔线",
      "下排 4 格、上排中部 2 格，所有格线完整",
      "下排 4 格、上排仅 1 格（中部偏右），下排右侧缺一条分隔线",
      "下排 4 格、上排中部 2 格，右上格下方缺一条横线"
    ],
    "images": [
      "assets/exam2/q43_solid.png"
    ],
    "option_images": [
      "assets/exam2/q43_A.png",
      "assets/exam2/q43_B.png",
      "assets/exam2/q43_C.png",
      "assets/exam2/q43_D.png"
    ],
    "material": null,
    "material_title": null,
    "answer": "B",
    "answer_letters": "B",
    "explanation": "从 B 面方向看，立体投影为 4 列：左、右两列各 1 层，中间两列各 2 层，故视图是下排 4 格、上排中部 2 格。A、B、D 外轮廓相同，但 A 下排右侧缺分隔线、D 右上格下方缺横线，按格线完整的图形选 B；C 上排只有 1 格，不符。",
    "difficulty": 3,
    "confidence": "low",
    "defects": [
      "扫描模糊，立体图中各列的高度分布无法可靠还原，解析按“中间两列 2 层、两端 1 层”的通行为解读",
      "A、B、D 三个选项外轮廓完全相同（下排 4 格、上排中部 2 格），A 与 D 还有内部线条缺失，题目无法唯一作答",
      "按另一种判读（左右两端各 2 层、中间 1 层）则四个选项均无正确答案，需以原卷核对"
    ],
    "tags": [
      "真题",
      "图形"
    ]
  },
  {
    "id": "exam2-044",
    "source": "exam2",
    "origin": "真题二（照片转写）",
    "type": "single",
    "subject": "图形推理",
    "kp": "KP-X12",
    "kp_name": "图形规律",
    "stem": "推演下列图片之间的规律，填入空白方框内最合适的选项（    ）。[图形序列：满圆→凸月→细残月→空白框]",
    "options": [
      "左上方凸月，缺口在右下",
      "空心圆（只有圆轮廓）",
      "上方圆拱形，底部被切去一个半圆缺口",
      "左下角一小段细残月，开口朝右上"
    ],
    "images": [
      "assets/exam2/q44_seq.png"
    ],
    "option_images": [
      "assets/exam2/q44_A.png",
      "assets/exam2/q44_B.png",
      "assets/exam2/q44_C.png",
      "assets/exam2/q44_D.png"
    ],
    "material": null,
    "material_title": null,
    "answer": "D",
    "answer_letters": "D",
    "explanation": "前三帧的暗部依次为满圆、凸月、细残月，缺口都从右上侵入，暗部面积逐帧缩小；下一帧应在左下保留更细的残月，D 符合。A 的缺口在右下（方向相反）；B 是空心圆，相当于暗部直接归零，跨度过大；C 的缺口在正下方，方向不符。",
    "difficulty": 3,
    "confidence": "medium",
    "defects": [
      "若按完整月相序列（满月→凸月→残月→新月）解读，B（空心圆）也可成立；本题按“暗部面积递缩”取 D，需以原卷答案核对"
    ],
    "tags": [
      "真题",
      "图形"
    ]
  },
  {
    "id": "exam2-045",
    "source": "exam2",
    "origin": "真题二（照片转写）",
    "type": "single",
    "subject": "图形推理",
    "kp": "KP-X12",
    "kp_name": "图形规律",
    "stem": "推演下列图片之间的规律，填入空白方框内最合适的选项（    ）。[柱形序列：1 根→2 根→3 根→空白框]",
    "options": [
      "四根竖柱，高度自左向右递减",
      "四根竖柱，高度自左向右递增",
      "四根竖柱，高度依次为低、高、低、高",
      "四根竖柱，高度依次为低、中、中、高（第三根低于第二根）"
    ],
    "images": [
      "assets/exam2/q45_seq.png"
    ],
    "option_images": [
      "assets/exam2/q45_A.png",
      "assets/exam2/q45_B.png",
      "assets/exam2/q45_C.png",
      "assets/exam2/q45_D.png"
    ],
    "material": null,
    "material_title": null,
    "answer": "B",
    "answer_letters": "B",
    "explanation": "前三帧依次为 1、2、3 根竖柱，且每帧内柱高自左向右递增（后一根比前一根高）；第四帧应为 4 根、高度自左向右递增的竖柱，只有 B 符合。A 递减、C 高低交替、D 第三根低于第二根，均不符合递增规律。",
    "difficulty": 3,
    "confidence": "medium",
    "defects": [
      "柱高递推为图形规律推断，扫描图柱顶略模糊，需以原卷核对"
    ],
    "tags": [
      "真题",
      "图形"
    ]
  }
];
if (typeof globalThis !== "undefined") globalThis.EXAM2_DATA = EXAM2_DATA;
