/* 由 tools/build-data.js 生成，请勿手改。
 * 数据来源：../需求/物资.json、../需求/容器.json、../需求/大坝点位.txt
 * 重新生成：node tools/build-data.js
 */
'use strict';

const DS_DATA = (() => {
  const ITEMS = [
    {
      "id": "it_001",
      "name": "非洲之心",
      "quality": "red",
      "value": 13140000,
      "w": 1,
      "h": 1,
      "subCat": "工艺",
      "from": [
        "大保险箱",
        "小保险箱",
        "高级储物箱"
      ],
      "note": "单件价值全表最高"
    },
    {
      "id": "it_002",
      "name": "赛伊德的怀表",
      "quality": "red",
      "value": 210000,
      "w": 1,
      "h": 1,
      "subCat": "工艺",
      "from": [
        "大保险箱",
        "小保险箱",
        "高级储物箱"
      ],
      "note": ""
    },
    {
      "id": "it_003",
      "name": "名贵机械表",
      "quality": "red",
      "value": 210000,
      "w": 1,
      "h": 1,
      "subCat": "工艺",
      "from": [
        "大保险箱",
        "小保险箱",
        "高级储物箱"
      ],
      "note": ""
    },
    {
      "id": "it_004",
      "name": "勋章",
      "quality": "gold",
      "value": 80000,
      "w": 1,
      "h": 1,
      "subCat": "工艺",
      "from": [
        "大保险箱",
        "小保险箱",
        "高级储物箱"
      ],
      "note": ""
    },
    {
      "id": "it_005",
      "name": "阿萨拉特色酒杯",
      "quality": "gold",
      "value": 60000,
      "w": 1,
      "h": 1,
      "subCat": "工艺",
      "from": [
        "大保险箱",
        "小保险箱",
        "高级储物箱"
      ],
      "note": ""
    },
    {
      "id": "it_006",
      "name": "发条八音盒",
      "quality": "gold",
      "value": 60000,
      "w": 1,
      "h": 1,
      "subCat": "工艺",
      "from": [
        "大保险箱",
        "小保险箱",
        "高级储物箱"
      ],
      "note": ""
    },
    {
      "id": "it_007",
      "name": "海盗金币",
      "quality": "gold",
      "value": 60000,
      "w": 1,
      "h": 1,
      "subCat": "工艺",
      "from": [
        "大保险箱",
        "小保险箱",
        "高级储物箱"
      ],
      "note": ""
    },
    {
      "id": "it_008",
      "name": "金条",
      "quality": "red",
      "value": 334000,
      "w": 1,
      "h": 2,
      "subCat": "工艺",
      "from": [
        "大保险箱",
        "小保险箱",
        "高级储物箱",
        "地下金库"
      ],
      "note": "1×2"
    },
    {
      "id": "it_009",
      "name": "荷美尔陶俑",
      "quality": "gold",
      "value": 80000,
      "w": 1,
      "h": 2,
      "subCat": "工艺",
      "from": [
        "大保险箱",
        "小保险箱",
        "高级储物箱"
      ],
      "note": "1×2"
    },
    {
      "id": "it_010",
      "name": "化石",
      "quality": "red",
      "value": 210000,
      "w": 2,
      "h": 1,
      "subCat": "工艺",
      "from": [
        "大保险箱",
        "小保险箱",
        "高级储物箱"
      ],
      "note": "2×1，注意与 1×2 方向不同"
    },
    {
      "id": "it_011",
      "name": "金枝桂冠",
      "quality": "gold",
      "value": 80000,
      "w": 2,
      "h": 1,
      "subCat": "工艺",
      "from": [
        "大保险箱",
        "小保险箱",
        "高级储物箱"
      ],
      "note": "2×1"
    },
    {
      "id": "it_012",
      "name": "珠宝头冠",
      "quality": "gold",
      "value": 130000,
      "w": 1,
      "h": 3,
      "subCat": "工艺",
      "from": [
        "大保险箱",
        "小保险箱",
        "高级储物箱"
      ],
      "note": "1×3"
    },
    {
      "id": "it_013",
      "name": "滑膛枪展品",
      "quality": "red",
      "value": 710000,
      "w": 1,
      "h": 4,
      "subCat": "工艺",
      "from": [
        "大保险箱",
        "小保险箱",
        "高级储物箱",
        "鸟蛋"
      ],
      "note": "1×4，h=4 超出保险箱边界，必拒；统一为红 71w"
    },
    {
      "id": "it_014",
      "name": "黄金瞪羚",
      "quality": "red",
      "value": 430000,
      "w": 2,
      "h": 2,
      "subCat": "工艺",
      "from": [
        "大保险箱",
        "小保险箱",
        "高级储物箱",
        "鸟蛋"
      ],
      "note": "2×2"
    },
    {
      "id": "it_015",
      "name": "座钟",
      "quality": "gold",
      "value": 190000,
      "w": 2,
      "h": 2,
      "subCat": "工艺",
      "from": [
        "大保险箱",
        "小保险箱",
        "高级储物箱"
      ],
      "note": "2×2"
    },
    {
      "id": "it_016",
      "name": "步战车模型",
      "quality": "red",
      "value": 1380000,
      "w": 2,
      "h": 3,
      "subCat": "工艺",
      "from": [
        "大保险箱",
        "小保险箱",
        "高级储物箱"
      ],
      "note": "2×3"
    },
    {
      "id": "it_017",
      "name": "本地特色首饰",
      "quality": "gold",
      "value": 370000,
      "w": 2,
      "h": 3,
      "subCat": "工艺",
      "from": [
        "大保险箱",
        "小保险箱",
        "高级储物箱"
      ],
      "note": "2×3"
    },
    {
      "id": "it_018",
      "name": "雷斯的留声机",
      "quality": "red",
      "value": 1280000,
      "w": 2,
      "h": 3,
      "subCat": "工艺",
      "from": [
        "大保险箱",
        "小保险箱",
        "高级储物箱"
      ],
      "note": "2×3"
    },
    {
      "id": "it_019",
      "name": "半身像",
      "quality": "red",
      "value": 1320000,
      "w": 2,
      "h": 3,
      "subCat": "工艺",
      "from": [
        "大保险箱",
        "小保险箱",
        "高级储物箱",
        "地下金库"
      ],
      "note": "2×3；地下金库露天产出"
    },
    {
      "id": "it_020",
      "name": "坦克模型",
      "quality": "red",
      "value": 2140000,
      "w": 3,
      "h": 3,
      "subCat": "工艺",
      "from": [
        "大保险箱",
        "小保险箱",
        "高级储物箱"
      ],
      "note": "3×3"
    },
    {
      "id": "it_021",
      "name": "量子储存",
      "quality": "red",
      "value": 270000,
      "w": 1,
      "h": 1,
      "subCat": "数据介质",
      "from": [
        "电脑 / 机箱"
      ],
      "note": ""
    },
    {
      "id": "it_022",
      "name": "实验数据",
      "quality": "red",
      "value": 230000,
      "w": 1,
      "h": 1,
      "subCat": "数据介质",
      "from": [
        "电脑 / 机箱"
      ],
      "note": ""
    },
    {
      "id": "it_023",
      "name": "曼德尔超算",
      "quality": "red",
      "value": 2020000,
      "w": 3,
      "h": 3,
      "subCat": "电子设备",
      "from": [
        "电脑 / 机箱",
        "收纳盒"
      ],
      "note": "3×3；电脑与收纳盒两池同价"
    },
    {
      "id": "it_024",
      "name": "设计图纸",
      "quality": "gold",
      "value": 60000,
      "w": 1,
      "h": 1,
      "subCat": "数据介质",
      "from": [
        "电脑 / 机箱"
      ],
      "note": ""
    },
    {
      "id": "it_025",
      "name": "云存储阵列",
      "quality": "red",
      "value": 1450000,
      "w": 2,
      "h": 3,
      "subCat": "电子设备",
      "from": [
        "服务器",
        "高级储物箱"
      ],
      "note": "2×3；统一 145w"
    },
    {
      "id": "it_026",
      "name": "高速磁盘阵列",
      "quality": "red",
      "value": 1560000,
      "w": 3,
      "h": 4,
      "subCat": "电子设备",
      "from": [
        "服务器"
      ],
      "note": "3×4，h=4 超出保险箱边界"
    },
    {
      "id": "it_027",
      "name": "军用电台",
      "quality": "red",
      "value": 830000,
      "w": 2,
      "h": 2,
      "subCat": "电子设备",
      "from": [
        "收纳盒",
        "鸟蛋"
      ],
      "note": "2×2"
    },
    {
      "id": "it_028",
      "name": "摄影机",
      "quality": "red",
      "value": 610000,
      "w": 2,
      "h": 2,
      "subCat": "电子设备",
      "from": [
        "收纳盒",
        "抽屉柜",
        "鸟蛋"
      ],
      "note": "2×2；统一 61w"
    },
    {
      "id": "it_029",
      "name": "固体燃料",
      "quality": "gold",
      "value": 60000,
      "w": 1,
      "h": 1,
      "subCat": "材料",
      "from": [
        "收纳盒"
      ],
      "note": ""
    },
    {
      "id": "it_030",
      "name": "陆军万用表",
      "quality": "gold",
      "value": 60000,
      "w": 1,
      "h": 1,
      "subCat": "工具",
      "from": [
        "收纳盒",
        "工具柜",
        "水泥车"
      ],
      "note": ""
    },
    {
      "id": "it_031",
      "name": "动力电池组",
      "quality": "red",
      "value": 1650000,
      "w": 3,
      "h": 4,
      "subCat": "材料",
      "from": [
        "工具柜",
        "水泥车"
      ],
      "note": "3×4，h=4，超保险箱边界"
    },
    {
      "id": "it_032",
      "name": "军用炸药",
      "quality": "gold",
      "value": 130000,
      "w": 2,
      "h": 2,
      "subCat": "工具",
      "from": [
        "工具柜",
        "水泥车"
      ],
      "note": "2×2；统一 13w"
    },
    {
      "id": "it_033",
      "name": "复苏呼吸机",
      "quality": "red",
      "value": 2420000,
      "w": 3,
      "h": 3,
      "subCat": "医疗",
      "from": [
        "医疗物资堆"
      ],
      "note": "3×3，占满保险箱"
    },
    {
      "id": "it_034",
      "name": "ECMO",
      "quality": "red",
      "value": 2040000,
      "w": 3,
      "h": 3,
      "subCat": "医疗",
      "from": [
        "医疗物资堆"
      ],
      "note": "3×3，占满保险箱"
    },
    {
      "id": "it_035",
      "name": "医疗机器人",
      "quality": "red",
      "value": 1260000,
      "w": 2,
      "h": 3,
      "subCat": "医疗",
      "from": [
        "医疗物资堆"
      ],
      "note": "2×3"
    },
    {
      "id": "it_036",
      "name": "呼吸机",
      "quality": "red",
      "value": 440000,
      "w": 2,
      "h": 2,
      "subCat": "医疗",
      "from": [
        "医疗物资堆"
      ],
      "note": "2×2"
    },
    {
      "id": "it_037",
      "name": "滤毒罐",
      "quality": "gold",
      "value": 60000,
      "w": 1,
      "h": 1,
      "subCat": "工具",
      "from": [
        "医疗物资堆"
      ],
      "note": ""
    },
    {
      "id": "it_038",
      "name": "血氧仪",
      "quality": "gold",
      "value": 60000,
      "w": 1,
      "h": 1,
      "subCat": "医疗",
      "from": [
        "医疗物资堆"
      ],
      "note": ""
    },
    {
      "id": "it_039",
      "name": "金房卡",
      "quality": "gold",
      "value": 500000,
      "w": 1,
      "h": 1,
      "subCat": "钥匙",
      "from": [
        "实验服",
        "地下金库"
      ],
      "note": ""
    },
    {
      "id": "it_040",
      "name": "红房卡",
      "quality": "red",
      "value": 2000000,
      "w": 1,
      "h": 1,
      "subCat": "钥匙",
      "from": [
        "实验服",
        "地下金库"
      ],
      "note": ""
    },
    {
      "id": "it_041",
      "name": "盒装挂耳咖啡",
      "quality": "gold",
      "value": 370000,
      "w": 2,
      "h": 1,
      "subCat": "工艺品",
      "from": [
        "武器箱"
      ],
      "note": "2×1"
    },
    {
      "id": "it_042",
      "name": "纯金打火机",
      "quality": "gold",
      "value": 60000,
      "w": 1,
      "h": 1,
      "subCat": "工艺品",
      "from": [
        "实验服",
        "地下金库"
      ],
      "note": ""
    },
    {
      "id": "it_043",
      "name": "军用信息终端",
      "quality": "red",
      "value": 900000,
      "w": 2,
      "h": 3,
      "subCat": "电子设备",
      "from": [
        "抽屉柜"
      ],
      "note": "2×3"
    },
    {
      "id": "it_044",
      "name": "便携军用雷达",
      "quality": "red",
      "value": 2150000,
      "w": 3,
      "h": 3,
      "subCat": "电子设备",
      "from": [
        "抽屉柜"
      ],
      "note": "3×3"
    },
    {
      "id": "it_045",
      "name": "紫外线灯",
      "quality": "gold",
      "value": 90000,
      "w": 1,
      "h": 2,
      "subCat": "工具",
      "from": [
        "抽屉柜"
      ],
      "note": "1×2"
    },
    {
      "id": "it_046",
      "name": "液压破门机",
      "quality": "gold",
      "value": 80000,
      "w": 1,
      "h": 2,
      "subCat": "工具",
      "from": [
        "抽屉柜"
      ],
      "note": "1×2"
    },
    {
      "id": "it_047",
      "name": "手机",
      "quality": "gold",
      "value": 60000,
      "w": 1,
      "h": 1,
      "subCat": "电子设备",
      "from": [
        "抽屉柜"
      ],
      "note": ""
    },
    {
      "id": "it_048",
      "name": "碳纤维板",
      "quality": "red",
      "value": 2040000,
      "w": 3,
      "h": 3,
      "subCat": "材料",
      "from": [
        "武器箱",
        "水泥车"
      ],
      "note": "3×3"
    },
    {
      "id": "it_049",
      "name": "军用炮弹",
      "quality": "red",
      "value": 1450000,
      "w": 2,
      "h": 3,
      "subCat": "工艺",
      "from": [
        "武器箱",
        "水泥车"
      ],
      "note": "2×3"
    },
    {
      "id": "it_050",
      "name": "燃料电池",
      "quality": "gold",
      "value": 370000,
      "w": 2,
      "h": 3,
      "subCat": "材料",
      "from": [
        "武器箱",
        "水泥车"
      ],
      "note": "2×3"
    },
    {
      "id": "it_051",
      "name": "军用无人机",
      "quality": "red",
      "value": 550000,
      "w": 2,
      "h": 2,
      "subCat": "电子设备",
      "from": [
        "鸟蛋"
      ],
      "note": "2×2"
    },
    {
      "id": "it_052",
      "name": "黄金鳄鱼头",
      "quality": "red",
      "value": 520000,
      "w": 2,
      "h": 2,
      "subCat": "工艺",
      "from": [
        "鸟蛋"
      ],
      "note": "2×2"
    },
    {
      "id": "it_053",
      "name": "咖啡",
      "quality": "gold",
      "value": 60000,
      "w": 1,
      "h": 1,
      "subCat": "材料",
      "from": [
        "实验服"
      ],
      "note": "需求容器池引用但物资表缺失，按金色 1×1 / 6w 补齐"
    }
  ];

  const POOLS = {
    "pool_big_safe": {
      "id": "pool_big_safe",
      "name": "大保险箱 · 工艺金藏品池",
      "entries": [
        {
          "name": "非洲之心",
          "quality": "red"
        },
        {
          "name": "坦克模型",
          "quality": "red"
        },
        {
          "name": "步战车模型",
          "quality": "red"
        },
        {
          "name": "雷斯的留声机",
          "quality": "red"
        },
        {
          "name": "半身像",
          "quality": "red"
        },
        {
          "name": "滑膛枪展品",
          "quality": "red"
        },
        {
          "name": "黄金瞪羚",
          "quality": "red"
        },
        {
          "name": "本地特色首饰",
          "quality": "gold"
        },
        {
          "name": "赛伊德的怀表",
          "quality": "gold"
        },
        {
          "name": "名贵机械表",
          "quality": "gold"
        },
        {
          "name": "珠宝头冠",
          "quality": "gold"
        },
        {
          "name": "座钟",
          "quality": "gold"
        },
        {
          "name": "化石",
          "quality": "gold"
        },
        {
          "name": "荷美尔陶俑",
          "quality": "gold"
        },
        {
          "name": "金枝桂冠",
          "quality": "gold"
        },
        {
          "name": "金条",
          "quality": "gold"
        },
        {
          "name": "勋章",
          "quality": "gold"
        },
        {
          "name": "阿萨拉特色酒杯",
          "quality": "gold"
        },
        {
          "name": "发条八音盒",
          "quality": "gold"
        },
        {
          "name": "海盗金币",
          "quality": "gold"
        }
      ],
      "note": ""
    },
    "pool_pc": {
      "id": "pool_pc",
      "name": "电脑 / 机箱池",
      "entries": [
        {
          "name": "曼德尔超算",
          "quality": "red"
        },
        {
          "name": "量子储存",
          "quality": "red"
        },
        {
          "name": "实验数据",
          "quality": "red"
        },
        {
          "name": "设计图纸",
          "quality": "gold"
        }
      ],
      "note": ""
    },
    "pool_server": {
      "id": "pool_server",
      "name": "服务器池（与电脑 / 机箱同池）",
      "entries": [
        {
          "name": "曼德尔超算",
          "quality": "red"
        },
        {
          "name": "量子储存",
          "quality": "red"
        },
        {
          "name": "实验数据",
          "quality": "red"
        },
        {
          "name": "设计图纸",
          "quality": "gold"
        }
      ],
      "note": ""
    },
    "pool_storage_box": {
      "id": "pool_storage_box",
      "name": "收纳盒池",
      "entries": [
        {
          "name": "曼德尔超算",
          "quality": "red"
        },
        {
          "name": "军用电台",
          "quality": "red"
        },
        {
          "name": "摄影机",
          "quality": "red"
        },
        {
          "name": "固体燃料",
          "quality": "gold"
        },
        {
          "name": "陆军万用表",
          "quality": "gold"
        }
      ],
      "note": ""
    },
    "pool_tool_cabinet": {
      "id": "pool_tool_cabinet",
      "name": "工具柜池",
      "entries": [
        {
          "name": "动力电池组",
          "quality": "red"
        },
        {
          "name": "军用炸药",
          "quality": "gold"
        },
        {
          "name": "陆军万用表",
          "quality": "gold"
        }
      ],
      "note": ""
    },
    "pool_medical": {
      "id": "pool_medical",
      "name": "医疗物资堆池",
      "entries": [
        {
          "name": "复苏呼吸机",
          "quality": "red"
        },
        {
          "name": "ECMO",
          "quality": "red"
        },
        {
          "name": "医疗机器人",
          "quality": "red"
        },
        {
          "name": "呼吸机",
          "quality": "red"
        },
        {
          "name": "滤毒罐",
          "quality": "gold"
        },
        {
          "name": "血氧仪",
          "quality": "gold"
        }
      ],
      "note": "本池红件为医疗藏品，均可入保险箱"
    },
    "pool_lab_coat": {
      "id": "pool_lab_coat",
      "name": "实验服池",
      "entries": [
        {
          "name": "红房卡",
          "quality": "red"
        },
        {
          "name": "金房卡",
          "quality": "gold"
        },
        {
          "name": "咖啡",
          "quality": "gold"
        },
        {
          "name": "纯金打火机",
          "quality": "gold"
        }
      ],
      "note": ""
    },
    "pool_drawer": {
      "id": "pool_drawer",
      "name": "抽屉柜池",
      "entries": [
        {
          "name": "便携军用雷达",
          "quality": "red"
        },
        {
          "name": "军用信息终端",
          "quality": "red"
        },
        {
          "name": "摄影机",
          "quality": "red"
        },
        {
          "name": "紫外线灯",
          "quality": "gold"
        },
        {
          "name": "液压破门机",
          "quality": "gold"
        },
        {
          "name": "手机",
          "quality": "gold"
        }
      ],
      "note": ""
    },
    "pool_premium": {
      "id": "pool_premium",
      "name": "高级储物箱池",
      "entries": [
        {
          "name": "云存储阵列",
          "quality": "red"
        },
        {
          "name": "非洲之心",
          "quality": "red"
        },
        {
          "name": "滑膛枪展品",
          "quality": "red"
        },
        {
          "name": "黄金瞪羚",
          "quality": "red"
        },
        {
          "name": "本地特色首饰",
          "quality": "gold"
        },
        {
          "name": "赛伊德的怀表",
          "quality": "gold"
        },
        {
          "name": "名贵机械表",
          "quality": "gold"
        },
        {
          "name": "珠宝头冠",
          "quality": "gold"
        },
        {
          "name": "座钟",
          "quality": "gold"
        },
        {
          "name": "化石",
          "quality": "gold"
        },
        {
          "name": "荷美尔陶俑",
          "quality": "gold"
        },
        {
          "name": "金枝桂冠",
          "quality": "gold"
        },
        {
          "name": "金条",
          "quality": "gold"
        },
        {
          "name": "勋章",
          "quality": "gold"
        },
        {
          "name": "阿萨拉特色酒杯",
          "quality": "gold"
        },
        {
          "name": "发条八音盒",
          "quality": "gold"
        },
        {
          "name": "海盗金币",
          "quality": "gold"
        }
      ],
      "note": "金品同大保险箱，红品仅云存储阵列，不含坦克/步战车/留声机/半身像"
    },
    "pool_air_storage": {
      "id": "pool_air_storage",
      "name": "航空储物箱池（工具柜∪抽屉柜）",
      "entries": [
        {
          "name": "动力电池组",
          "quality": "red"
        },
        {
          "name": "便携军用雷达",
          "quality": "red"
        },
        {
          "name": "军用信息终端",
          "quality": "red"
        },
        {
          "name": "摄影机",
          "quality": "red"
        },
        {
          "name": "军用炸药",
          "quality": "gold"
        },
        {
          "name": "陆军万用表",
          "quality": "gold"
        },
        {
          "name": "紫外线灯",
          "quality": "gold"
        },
        {
          "name": "液压破门机",
          "quality": "gold"
        },
        {
          "name": "手机",
          "quality": "gold"
        }
      ],
      "note": ""
    },
    "pool_weapon_box": {
      "id": "pool_weapon_box",
      "name": "武器箱池【低爆容器：90%金，10%红】",
      "entries": [
        {
          "name": "碳纤维板",
          "quality": "red"
        },
        {
          "name": "军用炮弹",
          "quality": "red"
        },
        {
          "name": "燃料电池",
          "quality": "gold"
        },
        {
          "name": "盒装挂耳咖啡",
          "quality": "gold"
        }
      ],
      "note": ""
    },
    "pool_bird_egg": {
      "id": "pool_bird_egg",
      "name": "鸟蛋池【低爆容器：90%金，10%红】",
      "entries": [
        {
          "name": "黄金瞪羚",
          "quality": "red"
        },
        {
          "name": "军用无人机",
          "quality": "red"
        },
        {
          "name": "军用电台",
          "quality": "red"
        },
        {
          "name": "摄影机",
          "quality": "red"
        },
        {
          "name": "黄金鳄鱼头",
          "quality": "red"
        },
        {
          "name": "滑膛枪展品",
          "quality": "red"
        }
      ],
      "note": ""
    },
    "pool_cement_truck": {
      "id": "pool_cement_truck",
      "name": "水泥车池【低爆容器：90%金，10%红】",
      "entries": [
        {
          "name": "碳纤维板",
          "quality": "red"
        },
        {
          "name": "军用炮弹",
          "quality": "red"
        },
        {
          "name": "动力电池组",
          "quality": "red"
        },
        {
          "name": "燃料电池",
          "quality": "gold"
        },
        {
          "name": "军用炸药",
          "quality": "gold"
        },
        {
          "name": "陆军万用表",
          "quality": "gold"
        }
      ],
      "note": ""
    },
    "pool_vault_underground": {
      "id": "pool_vault_underground",
      "name": "地下金库池【高爆容器：70%金，30%红】",
      "entries": [
        {
          "name": "非洲之心",
          "quality": "red"
        },
        {
          "name": "坦克模型",
          "quality": "red"
        },
        {
          "name": "步战车模型",
          "quality": "red"
        },
        {
          "name": "雷斯的留声机",
          "quality": "red"
        },
        {
          "name": "半身像",
          "quality": "red"
        },
        {
          "name": "滑膛枪展品",
          "quality": "red"
        },
        {
          "name": "黄金瞪羚",
          "quality": "red"
        },
        {
          "name": "本地特色首饰",
          "quality": "gold"
        },
        {
          "name": "赛伊德的怀表",
          "quality": "gold"
        },
        {
          "name": "名贵机械表",
          "quality": "gold"
        },
        {
          "name": "珠宝头冠",
          "quality": "gold"
        },
        {
          "name": "座钟",
          "quality": "gold"
        },
        {
          "name": "化石",
          "quality": "gold"
        },
        {
          "name": "荷美尔陶俑",
          "quality": "gold"
        },
        {
          "name": "金枝桂冠",
          "quality": "gold"
        },
        {
          "name": "金条",
          "quality": "gold"
        },
        {
          "name": "勋章",
          "quality": "gold"
        },
        {
          "name": "阿萨拉特色酒杯",
          "quality": "gold"
        },
        {
          "name": "发条八音盒",
          "quality": "gold"
        },
        {
          "name": "海盗金币",
          "quality": "gold"
        },
        {
          "name": "金房卡",
          "quality": "gold"
        },
        {
          "name": "红房卡",
          "quality": "red"
        },
        {
          "name": "纯金打火机",
          "quality": "gold"
        }
      ],
      "note": ""
    },
    "pool_enemy_loot_knife": {
      "id": "pool_enemy_loot_knife",
      "name": "敌方战利品_跑刀装敌人（仅战斗胜利后实例化）",
      "entries": [],
      "note": "entries留空；业务层取全部全局金色物资，红色过滤掉非洲之心+全部3x3/3x4红色大件；roll：90%金，10%红"
    },
    "pool_enemy_loot_normal": {
      "id": "pool_enemy_loot_normal",
      "name": "敌方战利品_常规装敌人（仅战斗胜利后实例化）",
      "entries": [],
      "note": "entries留空；业务层取全部全局金色物资，红色过滤掉非洲之心+全部3x3/3x4红色大件；roll：70%金，30%红"
    },
    "pool_enemy_loot_assault": {
      "id": "pool_enemy_loot_assault",
      "name": "敌方战利品_猛攻装敌人（仅战斗胜利后实例化）",
      "entries": [],
      "note": "entries留空；业务层取全部全局金色物资；红色仅过滤非洲之心，允许其余全部红色；roll：70%金，30%红"
    }
  };

  const CONTAINERS = {
    "big_safe": {
      "id": "big_safe",
      "name": "大保险箱",
      "aliases": [
        "免费大保险"
      ],
      "poolId": "pool_big_safe",
      "tier": "high",
      "rolls": [
        2,
        4
      ],
      "emptyChance": 0,
      "note": "高爆容器70%金30%红；20件工艺金藏品池，单件含非洲之心(1314w)与坦克模型(214w)"
    },
    "small_safe": {
      "id": "small_safe",
      "name": "小保险箱",
      "aliases": [
        "免费小保险",
        "手提保险箱",
        "小保险箱 x15",
        "金币堆",
        "小保险"
      ],
      "poolId": "pool_big_safe",
      "tier": "high",
      "rolls": [
        2,
        4
      ],
      "emptyChance": 0,
      "note": "高爆容器70%金30%红；与大保险箱同池"
    },
    "pc": {
      "id": "pc",
      "name": "电脑 / 机箱",
      "aliases": [
        "电脑",
        "电脑机箱"
      ],
      "poolId": "pool_pc",
      "tier": "high",
      "rolls": [
        2,
        4
      ],
      "emptyChance": 0,
      "note": "高爆容器70%金30%红；曼德尔超算(202w)主要来源"
    },
    "server": {
      "id": "server",
      "name": "服务器",
      "aliases": [],
      "poolId": "pool_server",
      "tier": "high",
      "rolls": [
        2,
        4
      ],
      "emptyChance": 0,
      "note": "测试反馈：服务器可掉落电脑 / 机箱的全部物资，与 pc 同池"
    },
    "storage_box": {
      "id": "storage_box",
      "name": "收纳盒",
      "aliases": [
        "手提箱"
      ],
      "poolId": "pool_storage_box",
      "tier": "low",
      "rolls": [
        2,
        4
      ],
      "emptyChance": 0,
      "note": "低爆容器90%金10%红"
    },
    "tool_cabinet": {
      "id": "tool_cabinet",
      "name": "工具柜",
      "aliases": [
        "工具箱"
      ],
      "poolId": "pool_tool_cabinet",
      "tier": "low",
      "rolls": [
        2,
        4
      ],
      "emptyChance": 0,
      "note": "低爆容器90%金10%红"
    },
    "medical_pile": {
      "id": "medical_pile",
      "name": "医疗物资堆",
      "aliases": [
        "医疗物资堆"
      ],
      "poolId": "pool_medical",
      "tier": "high",
      "rolls": [
        2,
        4
      ],
      "emptyChance": 0,
      "note": "高爆容器70%金30%红；复苏呼吸机242w / ECMO204w"
    },
    "lab_coat": {
      "id": "lab_coat",
      "name": "实验服",
      "aliases": [
        "白衣服",
        "实验服"
      ],
      "poolId": "pool_lab_coat",
      "tier": "low",
      "rolls": [
        2,
        4
      ],
      "emptyChance": 0.2,
      "note": "低爆容器90%金10%红；红房卡200w、金房卡50w来源"
    },
    "drawer": {
      "id": "drawer",
      "name": "抽屉柜",
      "aliases": [],
      "poolId": "pool_drawer",
      "tier": "high",
      "rolls": [
        2,
        4
      ],
      "emptyChance": 0,
      "note": "高爆容器70%金30%红；便携军用雷达215w"
    },
    "premium_box": {
      "id": "premium_box",
      "name": "高级储物箱",
      "aliases": [],
      "poolId": "pool_premium",
      "tier": "high",
      "rolls": [
        2,
        4
      ],
      "emptyChance": 0,
      "note": "高爆容器70%金30%红；金品同大保险箱，红品仅云存储阵列"
    },
    "air_storage": {
      "id": "air_storage",
      "name": "航空储物箱",
      "aliases": [
        "航空箱"
      ],
      "poolId": "pool_air_storage",
      "tier": "high",
      "rolls": [
        2,
        4
      ],
      "emptyChance": 0,
      "note": "高爆容器70%金30%红；工具柜+抽屉柜物资合并池，件数多收益高"
    },
    "weapon_box": {
      "id": "weapon_box",
      "name": "武器箱",
      "aliases": [
        "武器箱"
      ],
      "poolId": "pool_weapon_box",
      "tier": "low",
      "rolls": [
        2,
        4
      ],
      "emptyChance": 0,
      "note": "低爆容器90%金10%红；产出碳纤维板、军用炮弹、燃料电池、盒装挂耳咖啡"
    },
    "bird_egg": {
      "id": "bird_egg",
      "name": "鸟蛋",
      "aliases": [
        "鸟蛋",
        "鸟窝"
      ],
      "poolId": "pool_bird_egg",
      "tier": "low",
      "rolls": [
        2,
        4
      ],
      "emptyChance": 0,
      "note": "低爆容器90%金10%红；黄金瞪羚、军用无人机、军用电台、摄影机、黄金鳄鱼头、滑膛枪展品"
    },
    "cement_truck": {
      "id": "cement_truck",
      "name": "水泥车（可触发）",
      "aliases": [
        "水泥车（可触发）"
      ],
      "poolId": "pool_cement_truck",
      "tier": "low",
      "rolls": [
        2,
        4
      ],
      "emptyChance": 0,
      "note": "低爆容器90%金10%红；碳纤维板、军用炮弹、动力电池组、燃料电池、军用炸药、陆军万用表"
    },
    "vault_underground": {
      "id": "vault_underground",
      "name": "地下金库",
      "aliases": [
        "地下金库"
      ],
      "poolId": "pool_vault_underground",
      "tier": "high",
      "rolls": [
        2,
        4
      ],
      "emptyChance": 0,
      "note": "高爆容器70%金30%红；自带露天物资池：半身像、金条，不走开箱roll逻辑"
    },
    "enemy_loot_knife": {
      "id": "enemy_loot_knife",
      "name": "敌方物资_跑刀装",
      "aliases": [
        "敌方物资_跑刀装"
      ],
      "poolId": "pool_enemy_loot_knife",
      "tier": "enemy",
      "rolls": [
        1,
        3
      ],
      "emptyChance": 0,
      "note": "90%金色全部金物资，10%红色；红禁止非洲之心、全部3x3/3x4红色大件"
    },
    "enemy_loot_normal": {
      "id": "enemy_loot_normal",
      "name": "敌方物资_常规装",
      "aliases": [
        "敌方物资_常规装"
      ],
      "poolId": "pool_enemy_loot_normal",
      "tier": "enemy",
      "rolls": [
        1,
        3
      ],
      "emptyChance": 0,
      "note": "70%金色全部金物资，30%红色；红禁止非洲之心、全部3x3/3x4红色大件"
    },
    "enemy_loot_assault": {
      "id": "enemy_loot_assault",
      "name": "敌方物资_猛攻装",
      "aliases": [
        "敌方物资_猛攻装"
      ],
      "poolId": "pool_enemy_loot_assault",
      "tier": "enemy",
      "rolls": [
        1,
        3
      ],
      "emptyChance": 0,
      "note": "70%金色全部金物资，30%红色；红仅禁止非洲之心，允许其余全部红色含3x3/3x4大件"
    }
  };

  const LOCATIONS = [
    {
      "id": "军营",
      "name": "军营",
      "region": "西区",
      "near": [
        "行政西楼一号位",
        "管道"
      ],
      "adj": [
        "管道",
        "西区工地",
        "水泥厂",
        "丢包撤离点",
        "工地(中部)"
      ],
      "containers": [
        {
          "id": "pc",
          "count": 1,
          "taskOnly": false
        }
      ],
      "insurance": {
        "none": 0.5,
        "pc": 0.4,
        "small": 0,
        "big": 0.1
      },
      "outdoor": {
        "chance": 0.1,
        "redOnly": false,
        "slots": [
          "帐篷桌",
          "一楼武器架",
          "二楼桌",
          "三楼桌"
        ]
      },
      "note": "非任务点、非撤离点",
      "x": 25,
      "y": 28,
      "extraction": null,
      "gate": null,
      "taskRole": null
    },
    {
      "id": "水泥厂",
      "name": "水泥厂",
      "region": "西区",
      "near": [
        "水泥厂一号位",
        "水泥厂二号位(西区河滩)"
      ],
      "adj": [
        "西区河滩",
        "西区工地",
        "军营",
        "地道",
        "西常规撤离点",
        "中部河滩"
      ],
      "containers": [
        {
          "id": "tool_cabinet",
          "count": 1,
          "taskOnly": false
        },
        {
          "id": "pc",
          "count": 1,
          "taskOnly": false
        },
        {
          "id": "air_storage",
          "count": 1,
          "taskOnly": false
        },
        {
          "id": "weapon_box",
          "count": 1,
          "taskOnly": false
        }
      ],
      "insurance": {
        "none": 0.6,
        "pc": 0.3,
        "small": 0,
        "big": 0.1
      },
      "outdoor": {
        "chance": 0.12,
        "redOnly": false,
        "slots": [
          "中控操作台",
          "物料堆",
          "办公室桌"
        ]
      },
      "note": "非任务点、非撤离点",
      "x": 24,
      "y": 52,
      "extraction": null,
      "gate": null,
      "taskRole": null
    },
    {
      "id": "管道",
      "name": "管道",
      "region": "西区",
      "near": [
        "管道",
        "行政西楼一号位"
      ],
      "adj": [
        "军营",
        "西区工地"
      ],
      "containers": [
        {
          "id": "tool_cabinet",
          "count": 1,
          "taskOnly": false
        }
      ],
      "insurance": {
        "none": 1,
        "pc": 0,
        "small": 0,
        "big": 0
      },
      "outdoor": {
        "chance": 0.08,
        "redOnly": false,
        "slots": [
          "管道控制室",
          "管道平台"
        ]
      },
      "note": "非任务点、非撤离点",
      "x": 10,
      "y": 30,
      "extraction": null,
      "gate": null,
      "taskRole": null
    },
    {
      "id": "西区工地",
      "name": "西区工地",
      "region": "西区",
      "near": [
        "西区工地(管道外)",
        "管道"
      ],
      "adj": [
        "军营",
        "管道",
        "水泥厂",
        "西区河滩",
        "西常规撤离点",
        "丢包撤离点"
      ],
      "containers": [
        {
          "id": "bird_egg",
          "count": 1,
          "taskOnly": false
        }
      ],
      "insurance": {
        "none": 1,
        "pc": 0,
        "small": 0,
        "big": 0
      },
      "outdoor": {
        "chance": 0.09,
        "redOnly": false,
        "slots": [
          "工具棚",
          "临时办公桌"
        ]
      },
      "note": "非任务点、非撤离点",
      "x": 12,
      "y": 58,
      "extraction": null,
      "gate": null,
      "taskRole": null
    },
    {
      "id": "西区河滩",
      "name": "西区河滩",
      "region": "西区",
      "near": [
        "水泥厂二号位(西区河滩)",
        "水泥厂一号位"
      ],
      "adj": [
        "水泥厂",
        "西区工地",
        "中部河滩",
        "西常规撤离点"
      ],
      "containers": [
        {
          "id": "tool_cabinet",
          "count": 1,
          "taskOnly": false
        },
        {
          "id": "bird_egg",
          "count": 1,
          "taskOnly": false
        }
      ],
      "insurance": {
        "none": 1,
        "pc": 0,
        "small": 0,
        "big": 0
      },
      "outdoor": {
        "chance": 0.07,
        "redOnly": false,
        "slots": [
          "礁石旁",
          "废弃野餐桌"
        ]
      },
      "note": "非任务点、非撤离点",
      "x": 30,
      "y": 72,
      "extraction": null,
      "gate": null,
      "taskRole": null
    },
    {
      "id": "西常规撤离点",
      "name": "西常规撤离点",
      "region": "西区",
      "near": [
        "水泥厂",
        "西区工地",
        "西区河滩"
      ],
      "adj": [
        "西区工地",
        "西区河滩",
        "水泥厂"
      ],
      "containers": [],
      "insurance": {
        "none": 1,
        "pc": 0,
        "small": 0,
        "big": 0
      },
      "outdoor": {
        "chance": 0,
        "redOnly": false,
        "slots": []
      },
      "note": "撤离点；西区落地队伍禁止使用；搜刮不可用；主场为蹲撤离伏击",
      "x": 7,
      "y": 72,
      "extraction": "west-normal",
      "gate": null,
      "taskRole": null
    },
    {
      "id": "丢包撤离点",
      "name": "丢包撤离点",
      "region": "西区",
      "near": [
        "管道",
        "西区工地"
      ],
      "adj": [
        "军营",
        "西区工地",
        "工地(中部)"
      ],
      "containers": [],
      "insurance": {
        "none": 1,
        "pc": 0,
        "small": 0,
        "big": 0
      },
      "outdoor": {
        "chance": 0,
        "redOnly": false,
        "slots": []
      },
      "note": "撤离点；撤离条件=丢弃背包(背包物资全清，保险箱保留)；搜刮不可用",
      "x": 20,
      "y": 14,
      "extraction": "drop",
      "gate": null,
      "taskRole": null
    },
    {
      "id": "行政西楼",
      "name": "行政西楼",
      "region": "中部",
      "near": [
        "行政西楼一号位"
      ],
      "adj": [
        "金库",
        "标杆任务点",
        "地道",
        "工地(中部)",
        "行政东楼",
        "集装箱"
      ],
      "containers": [
        {
          "id": "pc",
          "count": 1,
          "taskOnly": false
        },
        {
          "id": "small_safe",
          "count": 1,
          "taskOnly": false
        },
        {
          "id": "weapon_box",
          "count": 1,
          "taskOnly": false
        },
        {
          "id": "lab_coat",
          "count": 1,
          "taskOnly": false
        },
        {
          "id": "small_safe",
          "count": 1,
          "taskOnly": false
        }
      ],
      "insurance": {
        "none": 0,
        "pc": 0.5,
        "small": 0,
        "big": 0.5
      },
      "outdoor": {
        "chance": 0.11,
        "redOnly": false,
        "slots": [
          "主楼办公室",
          "主控室",
          "走廊置物台"
        ]
      },
      "note": "拉闸点之一(行政西楼侧闸)；非任务接取点",
      "x": 44,
      "y": 42,
      "extraction": null,
      "gate": "west",
      "taskRole": null
    },
    {
      "id": "行政东楼",
      "name": "行政东楼",
      "region": "中部",
      "near": [
        "行政东楼一号位",
        "坝顶撤离点"
      ],
      "adj": [
        "金库",
        "地道",
        "集装箱",
        "行政西楼",
        "停车场",
        "坝顶"
      ],
      "containers": [
        {
          "id": "pc",
          "count": 1,
          "taskOnly": false
        },
        {
          "id": "small_safe",
          "count": 1,
          "taskOnly": false
        },
        {
          "id": "weapon_box",
          "count": 1,
          "taskOnly": false
        },
        {
          "id": "lab_coat",
          "count": 1,
          "taskOnly": false
        },
        {
          "id": "small_safe",
          "count": 1,
          "taskOnly": false
        }
      ],
      "insurance": {
        "none": 0,
        "pc": 0.5,
        "small": 0,
        "big": 0.5
      },
      "outdoor": {
        "chance": 0.11,
        "redOnly": false,
        "slots": [
          "主楼办公室",
          "主控室",
          "走廊置物台"
        ]
      },
      "note": "非任务接取点",
      "x": 55,
      "y": 44,
      "extraction": null,
      "gate": null,
      "taskRole": null
    },
    {
      "id": "中部河滩",
      "name": "中部河滩",
      "region": "中部",
      "near": [
        "西区河滩"
      ],
      "adj": [
        "小变电站",
        "水泥厂",
        "标杆任务点",
        "西区河滩",
        "地道",
        "任务撤离点"
      ],
      "containers": [
        {
          "id": "tool_cabinet",
          "count": 1,
          "taskOnly": false
        },
        {
          "id": "bird_egg",
          "count": 1,
          "taskOnly": false
        }
      ],
      "insurance": {
        "none": 1,
        "pc": 0,
        "small": 0,
        "big": 0
      },
      "outdoor": {
        "chance": 0.06,
        "redOnly": false,
        "slots": [
          "石块边",
          "废弃帐篷"
        ]
      },
      "note": "非任务点、非撤离点",
      "x": 35,
      "y": 68,
      "extraction": null,
      "gate": null,
      "taskRole": null
    },
    {
      "id": "地道",
      "name": "地道",
      "region": "中部",
      "near": [
        "水泥厂一号位"
      ],
      "adj": [
        "水泥厂",
        "中部河滩",
        "大变电站",
        "行政西楼",
        "行政东楼"
      ],
      "containers": [
        {
          "id": "tool_cabinet",
          "count": 1,
          "taskOnly": false
        }
      ],
      "insurance": {
        "none": 1,
        "pc": 0,
        "small": 0,
        "big": 0
      },
      "outdoor": {
        "chance": 0.07,
        "redOnly": false,
        "slots": [
          "地道岔口置物台",
          "管道旁"
        ]
      },
      "note": "窄道易被伏击；非任务点",
      "x": 46,
      "y": 55,
      "extraction": null,
      "gate": null,
      "taskRole": null
    },
    {
      "id": "集装箱",
      "name": "集装箱",
      "region": "中部",
      "near": [
        "行政东楼一号位",
        "行政西楼一号位"
      ],
      "adj": [
        "工地(中部)",
        "金库",
        "停车场",
        "行政东楼",
        "行政西楼",
        "拉闸撤离点"
      ],
      "containers": [
        {
          "id": "tool_cabinet",
          "count": 1,
          "taskOnly": false
        },
        {
          "id": "air_storage",
          "count": 1,
          "taskOnly": false
        },
        {
          "id": "medical_pile",
          "count": 1,
          "taskOnly": false
        },
        {
          "id": "weapon_box",
          "count": 1,
          "taskOnly": false
        }
      ],
      "insurance": {
        "none": 1,
        "pc": 0,
        "small": 0,
        "big": 0
      },
      "outdoor": {
        "chance": 0.08,
        "redOnly": false,
        "slots": [
          "箱顶",
          "箱内办公桌"
        ]
      },
      "note": "非任务点、非撤离点",
      "x": 58,
      "y": 33,
      "extraction": null,
      "gate": null,
      "taskRole": null
    },
    {
      "id": "金库",
      "name": "金库",
      "region": "中部",
      "near": [
        "行政东楼一号位",
        "行政西楼一号位"
      ],
      "adj": [
        "行政东楼",
        "行政西楼",
        "集装箱",
        "金库保险点",
        "工地(中部)",
        "拉闸撤离点"
      ],
      "containers": [
        {
          "id": "tool_cabinet",
          "count": 1,
          "taskOnly": false
        },
        {
          "id": "pc",
          "count": 1,
          "taskOnly": false
        }
      ],
      "insurance": {
        "none": 1,
        "pc": 0,
        "small": 0,
        "big": 0
      },
      "outdoor": {
        "chance": 0.13,
        "redOnly": false,
        "slots": [
          "金库走廊",
          "金库外平台"
        ]
      },
      "note": "高价值核心区；标杆任务必经(需开金库保险点门闸)",
      "x": 65,
      "y": 22,
      "extraction": null,
      "gate": null,
      "taskRole": null
    },
    {
      "id": "金库保险点",
      "name": "金库保险点",
      "region": "中部",
      "near": [
        "行政东楼一号位",
        "行政西楼一号位"
      ],
      "adj": [
        "金库"
      ],
      "containers": [
        {
          "id": "small_safe",
          "count": 15,
          "taskOnly": true
        }
      ],
      "insurance": {
        "none": 0,
        "pc": 0,
        "small": 0,
        "big": 0,
        "taskBoxes": 15
      },
      "outdoor": {
        "chance": 0.15,
        "redOnly": true,
        "slots": [
          "保险室地面(露天大红)"
        ]
      },
      "note": "破壁/硬通货任务最终搜刮点；执行任务步骤时10%概率反伏击或老六",
      "x": 72,
      "y": 17,
      "extraction": null,
      "gate": null,
      "taskRole": "vault"
    },
    {
      "id": "工地(中部)",
      "name": "工地(中部)",
      "region": "中部",
      "near": [
        "行政西楼一号位"
      ],
      "adj": [
        "行政西楼",
        "标杆任务点",
        "军营",
        "集装箱",
        "金库",
        "丢包撤离点"
      ],
      "containers": [
        {
          "id": "tool_cabinet",
          "count": 1,
          "taskOnly": false
        }
      ],
      "insurance": {
        "none": 1,
        "pc": 0,
        "small": 0,
        "big": 0
      },
      "outdoor": {
        "chance": 0.08,
        "redOnly": false,
        "slots": [
          "井盖旁",
          "建材堆"
        ]
      },
      "note": "硬通货任务「开井盖开关」步骤点；执行任务步骤时10%概率反伏击或老六",
      "x": 41,
      "y": 38,
      "extraction": null,
      "gate": null,
      "taskRole": "switch"
    },
    {
      "id": "标杆任务点",
      "name": "标杆任务点",
      "region": "中部",
      "near": [
        "行政东楼一号位",
        "行政西楼一号位"
      ],
      "adj": [
        "行政西楼",
        "中部河滩",
        "工地(中部)",
        "停车场",
        "大变电站"
      ],
      "containers": [],
      "insurance": {
        "none": 1,
        "pc": 0,
        "small": 0,
        "big": 0
      },
      "outdoor": {
        "chance": 0.09,
        "redOnly": false,
        "slots": [
          "任务桌",
          "外围掩体"
        ]
      },
      "note": "接取任务入口：每局随机出1种(破壁50% / 硬通货50%)；执行任务步骤时10%概率反伏击或老六",
      "x": 40,
      "y": 52,
      "extraction": null,
      "gate": null,
      "taskRole": "board"
    },
    {
      "id": "任务撤离点",
      "name": "任务撤离点",
      "region": "中部",
      "near": [
        "西区河滩"
      ],
      "adj": [
        "中部河滩",
        "小变电站"
      ],
      "containers": [],
      "insurance": {
        "none": 1,
        "pc": 0,
        "small": 0,
        "big": 0
      },
      "outdoor": {
        "chance": 0,
        "redOnly": false,
        "slots": []
      },
      "note": "撤离点；撤离条件=已接取并完成本局标杆任务；搜刮不可用",
      "x": 52,
      "y": 68,
      "extraction": "task",
      "gate": null,
      "taskRole": null
    },
    {
      "id": "拉闸撤离点",
      "name": "拉闸撤离点",
      "region": "中部",
      "near": [
        "行政西楼一号位",
        "行政东楼一号位"
      ],
      "adj": [
        "金库",
        "集装箱"
      ],
      "containers": [],
      "insurance": {
        "none": 1,
        "pc": 0,
        "small": 0,
        "big": 0
      },
      "outdoor": {
        "chance": 0,
        "redOnly": false,
        "slots": []
      },
      "note": "撤离点；撤离条件=行政西楼(行政主楼西侧)拉闸 或 大变电站拉闸；搜刮不可用",
      "x": 62,
      "y": 58,
      "extraction": "gate",
      "gate": null,
      "taskRole": null
    },
    {
      "id": "游客中心",
      "name": "游客中心",
      "region": "东区",
      "near": [
        "东常规撤离点",
        "小变电一号位",
        "坝顶撤离点"
      ],
      "adj": [
        "坝顶",
        "大变电站",
        "停车场",
        "东常规撤离点",
        "野外营地",
        "东边流放位",
        "坝顶撤离点"
      ],
      "containers": [
        {
          "id": "pc",
          "count": 1,
          "taskOnly": false
        },
        {
          "id": "small_safe",
          "count": 1,
          "taskOnly": false
        }
      ],
      "insurance": {
        "none": 0.55,
        "pc": 0.38,
        "small": 0,
        "big": 0.07
      },
      "outdoor": {
        "chance": 0.1,
        "redOnly": false,
        "slots": [
          "前台柜台",
          "办公室内"
        ]
      },
      "note": "非任务点、非撤离点",
      "x": 80,
      "y": 82,
      "extraction": null,
      "gate": null,
      "taskRole": null
    },
    {
      "id": "坝顶",
      "name": "坝顶",
      "region": "东区",
      "near": [
        "坝顶撤离点",
        "东常规撤离点"
      ],
      "adj": [
        "游客中心",
        "大变电站",
        "坝顶撤离点",
        "行政东楼",
        "停车场",
        "东常规撤离点"
      ],
      "containers": [
        {
          "id": "tool_cabinet",
          "count": 1,
          "taskOnly": false
        },
        {
          "id": "lab_coat",
          "count": 1,
          "taskOnly": false
        }
      ],
      "insurance": {
        "none": 1,
        "pc": 0,
        "small": 0,
        "big": 0
      },
      "outdoor": {
        "chance": 0.11,
        "redOnly": false,
        "slots": [
          "坝顶控制台",
          "瞭望台"
        ]
      },
      "note": "视野好但掩体少；非任务点",
      "x": 80,
      "y": 44,
      "extraction": null,
      "gate": null,
      "taskRole": null
    },
    {
      "id": "大变电站",
      "name": "大变电站",
      "region": "东区",
      "near": [
        "坝顶撤离点",
        "小变电二号位",
        "小变电一号位"
      ],
      "adj": [
        "坝顶",
        "野外营地",
        "小变电站",
        "游客中心",
        "停车场",
        "地道",
        "标杆任务点",
        "东常规撤离点"
      ],
      "containers": [
        {
          "id": "tool_cabinet",
          "count": 1,
          "taskOnly": false
        },
        {
          "id": "server",
          "count": 1,
          "taskOnly": false
        },
        {
          "id": "lab_coat",
          "count": 1,
          "taskOnly": false
        }
      ],
      "insurance": {
        "none": 0.65,
        "pc": 0.3,
        "small": 0,
        "big": 0.05
      },
      "outdoor": {
        "chance": 0.09,
        "redOnly": false,
        "slots": [
          "主控柜",
          "设备堆"
        ]
      },
      "note": "拉闸点之一(东区闸)；非任务点",
      "x": 57,
      "y": 64,
      "extraction": null,
      "gate": "east",
      "taskRole": null
    },
    {
      "id": "小变电站",
      "name": "小变电站",
      "region": "东区",
      "near": [
        "小变电一号位",
        "小变电二号位"
      ],
      "adj": [
        "野外营地",
        "大变电站",
        "中部河滩",
        "任务撤离点"
      ],
      "containers": [
        {
          "id": "tool_cabinet",
          "count": 1,
          "taskOnly": false
        },
        {
          "id": "small_safe",
          "count": 1,
          "taskOnly": false
        },
        {
          "id": "air_storage",
          "count": 1,
          "taskOnly": false
        }
      ],
      "insurance": {
        "none": 1,
        "pc": 0,
        "small": 0,
        "big": 0
      },
      "outdoor": {
        "chance": 0.07,
        "redOnly": false,
        "slots": [
          "低压柜旁",
          "值班室桌"
        ]
      },
      "note": "非任务点、非撤离点",
      "x": 50,
      "y": 80,
      "extraction": null,
      "gate": null,
      "taskRole": null
    },
    {
      "id": "停车场",
      "name": "停车场",
      "region": "东区",
      "near": [
        "行政东楼一号位",
        "坝顶撤离点"
      ],
      "adj": [
        "游客中心",
        "大变电站",
        "行政东楼",
        "坝顶",
        "集装箱",
        "标杆任务点"
      ],
      "containers": [
        {
          "id": "tool_cabinet",
          "count": 1,
          "taskOnly": false
        },
        {
          "id": "air_storage",
          "count": 1,
          "taskOnly": false
        },
        {
          "id": "weapon_box",
          "count": 1,
          "taskOnly": false
        }
      ],
      "insurance": {
        "none": 1,
        "pc": 0,
        "small": 0,
        "big": 0
      },
      "outdoor": {
        "chance": 0.08,
        "redOnly": false,
        "slots": [
          "车辆后备箱",
          "岗亭桌"
        ]
      },
      "note": "非任务点、非撤离点",
      "x": 70,
      "y": 52,
      "extraction": null,
      "gate": null,
      "taskRole": null
    },
    {
      "id": "野外营地",
      "name": "野外营地",
      "region": "东区",
      "near": [
        "小变电二号位",
        "小变电一号位",
        "东边流放位"
      ],
      "adj": [
        "游客中心",
        "大变电站",
        "小变电站",
        "东边流放位",
        "东常规撤离点"
      ],
      "containers": [
        {
          "id": "tool_cabinet",
          "count": 1,
          "taskOnly": false
        }
      ],
      "insurance": {
        "none": 1,
        "pc": 0,
        "small": 0,
        "big": 0
      },
      "outdoor": {
        "chance": 0.07,
        "redOnly": false,
        "slots": [
          "帐篷内",
          "篝火旁"
        ]
      },
      "note": "非任务点、非撤离点",
      "x": 62,
      "y": 84,
      "extraction": null,
      "gate": null,
      "taskRole": null
    },
    {
      "id": "东边流放位",
      "name": "东边流放位",
      "region": "东区",
      "near": [
        "东边流放位",
        "东常规撤离点"
      ],
      "adj": [
        "野外营地",
        "游客中心"
      ],
      "containers": [
        {
          "id": "tool_cabinet",
          "count": 1,
          "taskOnly": false
        }
      ],
      "insurance": {
        "none": 1,
        "pc": 0,
        "small": 0,
        "big": 0
      },
      "outdoor": {
        "chance": 0.06,
        "redOnly": false,
        "slots": [
          "荒弃货架"
        ]
      },
      "note": "东区偏远落地角，非任务点、非撤离点",
      "x": 88,
      "y": 94,
      "extraction": null,
      "gate": null,
      "taskRole": null
    },
    {
      "id": "东常规撤离点",
      "name": "东常规撤离点",
      "region": "东区",
      "near": [
        "东常规撤离点",
        "游客中心",
        "坝顶撤离点"
      ],
      "adj": [
        "游客中心",
        "坝顶",
        "野外营地",
        "大变电站"
      ],
      "containers": [],
      "insurance": {
        "none": 1,
        "pc": 0,
        "small": 0,
        "big": 0
      },
      "outdoor": {
        "chance": 0,
        "redOnly": false,
        "slots": []
      },
      "note": "撤离点；东区落地队伍禁止使用；搜刮不可用",
      "x": 93,
      "y": 78,
      "extraction": "east-normal",
      "gate": null,
      "taskRole": null
    },
    {
      "id": "坝顶撤离点",
      "name": "坝顶撤离点",
      "region": "东区",
      "near": [
        "坝顶撤离点",
        "东常规撤离点"
      ],
      "adj": [
        "坝顶",
        "游客中心"
      ],
      "containers": [],
      "insurance": {
        "none": 1,
        "pc": 0,
        "small": 0,
        "big": 0
      },
      "outdoor": {
        "chance": 0,
        "redOnly": false,
        "slots": []
      },
      "note": "撤离点；撤离条件=背包内物资件数 ≤ 3（保险箱不计入）；搜刮不可用",
      "x": 87,
      "y": 50,
      "extraction": "dam-top",
      "gate": null,
      "taskRole": null
    }
  ];

  const ITEM_BY_NAME = Object.fromEntries(ITEMS.map((item) => [item.name, item]));

  return {
    ITEMS,
    ITEM_BY_NAME,
    POOLS,
    CONTAINERS,
    LOCATIONS,
    LOCATION_BY_ID: Object.fromEntries(LOCATIONS.map((loc) => [loc.id, loc])),
    RED_ITEMS: ITEMS.filter((item) => item.quality === 'red'),
    GOLD_ITEMS: ITEMS.filter((item) => item.quality === 'gold'),
  };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = DS_DATA;