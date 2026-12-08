'use strict';

const DS_MAPS = {
  "longbow": {
    "id": "longbow",
    "name": "长弓溪谷",
    "timeMinutes": 30,
    "teamCount": 10,
    "locations": [
      {
        "id": "加尔比旧址",
        "name": "加尔比旧址",
        "region": "西区",
        "near": [
          "旧址1号位",
          "牧场2号位",
          "庄园1号位"
        ],
        "adj": [
          "小型庄园",
          "沙径牧场"
        ],
        "containers": [
          {
            "id": "bird_egg",
            "count": 1
          },
          {
            "id": "lab_coat",
            "count": 1
          },
          {
            "id": "premium_suitcase",
            "count": 1
          },
          {
            "id": "field_box",
            "count": 1
          }
        ],
        "insurance": {
          "none": 1
        },
        "outdoor": {
          "chance": 0.1,
          "redOnly": false,
          "slots": [],
          "categories": []
        },
        "note": "非任务点、非撤离点",
        "x": 12,
        "y": 30,
        "extraction": null,
        "gate": null,
        "taskRole": null,
        "kind": "regular"
      },
      {
        "id": "小型庄园",
        "name": "小型庄园",
        "region": "西区",
        "near": [
          "庄园1号位",
          "旧址1号位",
          "变电站2号位"
        ],
        "adj": [
          "加尔比旧址",
          "世外桃源",
          "变电站"
        ],
        "containers": [
          {
            "id": "bird_egg",
            "count": 1
          },
          {
            "id": "tool_box",
            "count": 1
          },
          {
            "id": "medical_bag",
            "count": 1
          }
        ],
        "insurance": {
          "none": 1
        },
        "outdoor": {
          "chance": 0.1,
          "redOnly": false,
          "slots": [],
          "categories": []
        },
        "note": "非任务点、非撤离点",
        "x": 25,
        "y": 40,
        "extraction": null,
        "gate": null,
        "taskRole": null,
        "kind": "regular"
      },
      {
        "id": "沙径牧场",
        "name": "沙径牧场",
        "region": "西区",
        "near": [
          "牧场1号位",
          "牧场2号位",
          "坠机1号位"
        ],
        "adj": [
          "加尔比旧址",
          "坠机之地",
          "峡间撤离点",
          "牧场丢包撤离点"
        ],
        "containers": [
          {
            "id": "tool_box",
            "count": 1
          },
          {
            "id": "tool_cabinet",
            "count": 1
          },
          {
            "id": "bird_egg",
            "count": 1
          },
          {
            "id": "express_box",
            "count": 1
          }
        ],
        "insurance": {
          "none": 1
        },
        "outdoor": {
          "chance": 0.1,
          "redOnly": false,
          "slots": [],
          "categories": []
        },
        "note": "非任务点、非撤离点",
        "x": 18,
        "y": 55,
        "extraction": null,
        "gate": null,
        "taskRole": null,
        "kind": "regular"
      },
      {
        "id": "坠机之地",
        "name": "坠机之地",
        "region": "西区",
        "near": [
          "坠机1号位",
          "牧场2号位",
          "检查站1号位"
        ],
        "adj": [
          "沙径牧场",
          "检查站"
        ],
        "containers": [
          {
            "id": "lab_coat",
            "count": 1
          },
          {
            "id": "tool_box",
            "count": 1
          },
          {
            "id": "tool_cabinet",
            "count": 1
          },
          {
            "id": "bird_egg",
            "count": 1
          },
          {
            "id": "premium_suitcase",
            "count": 1
          },
          {
            "id": "express_box",
            "count": 1
          }
        ],
        "insurance": {
          "none": 0.6,
          "small": 0.4
        },
        "outdoor": {
          "chance": 0.1,
          "redOnly": false,
          "slots": [],
          "categories": []
        },
        "note": "非任务点、非撤离点",
        "x": 10,
        "y": 70,
        "extraction": null,
        "gate": null,
        "taskRole": null,
        "kind": "regular"
      },
      {
        "id": "世外桃源",
        "name": "世外桃源",
        "region": "西区",
        "near": [
          "庄园1号位"
        ],
        "adj": [
          "小型庄园"
        ],
        "containers": [],
        "insurance": {
          "none": 1
        },
        "outdoor": {
          "chance": 0,
          "redOnly": false,
          "slots": [],
          "categories": []
        },
        "note": "位于小型庄园正上方，非任务点、非撤离点",
        "x": 28,
        "y": 27,
        "extraction": null,
        "gate": null,
        "taskRole": null,
        "kind": "regular"
      },
      {
        "id": "变电站",
        "name": "变电站",
        "region": "北区",
        "near": [
          "变电站1号位",
          "变电站2号位",
          "庄园1号位"
        ],
        "adj": [
          "超星车站",
          "小型庄园"
        ],
        "containers": [
          {
            "id": "pc_case",
            "count": 1
          },
          {
            "id": "manhole",
            "count": 1
          },
          {
            "id": "tool_box",
            "count": 1
          },
          {
            "id": "tool_cabinet",
            "count": 1
          }
        ],
        "insurance": {},
        "outdoor": {
          "chance": 0.2,
          "redOnly": false,
          "slots": [],
          "categories": []
        },
        "note": "非任务点、非撤离点",
        "x": 38,
        "y": 30,
        "extraction": null,
        "gate": null,
        "taskRole": null,
        "kind": "regular"
      },
      {
        "id": "超星车站",
        "name": "超星车站",
        "region": "北区",
        "near": [
          "超星车站1号位",
          "雷达站1号位",
          "雷达站2号位"
        ],
        "adj": [
          "变电站",
          "标杆任务点",
          "雷达站"
        ],
        "containers": [
          {
            "id": "weapon_box",
            "count": 2
          },
          {
            "id": "manhole",
            "count": 1
          },
          {
            "id": "tool_box",
            "count": 1
          },
          {
            "id": "tool_cabinet",
            "count": 1
          },
          {
            "id": "bird_egg",
            "count": 1
          }
        ],
        "insurance": {},
        "outdoor": {
          "chance": 0.2,
          "redOnly": false,
          "slots": [],
          "categories": []
        },
        "note": "拉闸解锁火车拉闸撤离点，包含拉闸交互点，非撤离点",
        "x": 50,
        "y": 22,
        "extraction": null,
        "gate": "train",
        "taskRole": null,
        "kind": "regular"
      },
      {
        "id": "雷达站",
        "name": "雷达站",
        "region": "北区",
        "near": [
          "雷达站1号位",
          "雷达站2号位",
          "超星车站1号位",
          "储藏站1号位"
        ],
        "adj": [
          "超星车站",
          "储藏站",
          "标杆任务点"
        ],
        "containers": [
          {
            "id": "pc",
            "count": 1
          },
          {
            "id": "pc_case",
            "count": 1
          },
          {
            "id": "air_storage",
            "count": 2
          },
          {
            "id": "premium_suitcase",
            "count": 1
          },
          {
            "id": "travel_bag",
            "count": 1
          },
          {
            "id": "server",
            "count": 1
          },
          {
            "id": "medical_pile",
            "count": 1
          }
        ],
        "insurance": {
          "big": 1
        },
        "outdoor": {
          "chance": 0.2,
          "redOnly": false,
          "slots": [],
          "categories": []
        },
        "note": "非任务点、非撤离点",
        "x": 62,
        "y": 18,
        "extraction": null,
        "gate": null,
        "taskRole": null,
        "kind": "regular"
      },
      {
        "id": "储藏站",
        "name": "储藏站",
        "region": "北区",
        "near": [
          "储藏站1号位",
          "雷达站2号位"
        ],
        "adj": [
          "雷达站",
          "储藏站内部",
          "溪谷岩洞",
          "标杆任务点"
        ],
        "containers": [
          {
            "id": "medical_pile",
            "count": 1
          },
          {
            "id": "weapon_box",
            "count": 1
          },
          {
            "id": "tool_box",
            "count": 1
          },
          {
            "id": "bird_egg",
            "count": 1
          }
        ],
        "insurance": {
          "none": 1
        },
        "outdoor": {
          "chance": 0.1,
          "redOnly": false,
          "slots": [],
          "categories": []
        },
        "note": "任务点、非撤离点",
        "x": 66,
        "y": 35,
        "extraction": null,
        "gate": null,
        "taskRole": "place",
        "kind": "regular"
      },
      {
        "id": "储藏站内部",
        "name": "储藏站内部",
        "region": "北区",
        "near": [
          "储藏站1号位"
        ],
        "adj": [
          "储藏站"
        ],
        "containers": [],
        "insurance": {
          "none": 1
        },
        "outdoor": {
          "chance": 0,
          "redOnly": false,
          "slots": [],
          "categories": []
        },
        "note": "储藏站右上方，非任务点、非撤离点",
        "x": 73,
        "y": 33,
        "extraction": null,
        "gate": null,
        "taskRole": "reward",
        "kind": "regular"
      },
      {
        "id": "标杆任务点",
        "name": "标杆任务点",
        "region": "北区",
        "near": [
          "雷达站2号位",
          "储藏站1号位",
          "酒店1号位"
        ],
        "adj": [
          "超星车站",
          "阿米亚小镇",
          "储藏站",
          "雷达站"
        ],
        "containers": [],
        "insurance": {
          "none": 1
        },
        "outdoor": {
          "chance": 0,
          "redOnly": false,
          "slots": [],
          "categories": []
        },
        "note": "位于超星车站与阿米亚小镇中间，任务点、标杆任务接取点、非撤离点",
        "x": 56,
        "y": 42,
        "extraction": null,
        "gate": null,
        "taskRole": "board",
        "kind": "regular"
      },
      {
        "id": "溪谷岩洞",
        "name": "溪谷岩洞",
        "region": "北区",
        "near": [
          "储藏站1号位",
          "小镇1号位"
        ],
        "adj": [
          "储藏站",
          "阿米亚小镇"
        ],
        "containers": [
          {
            "id": "bird_egg",
            "count": 1
          },
          {
            "id": "express_box",
            "count": 1
          },
          {
            "id": "tool_box",
            "count": 1
          }
        ],
        "insurance": {
          "none": 1
        },
        "outdoor": {
          "chance": 0,
          "redOnly": false,
          "slots": [],
          "categories": []
        },
        "note": "储藏站右下方，非任务点、非撤离点",
        "x": 72,
        "y": 48,
        "extraction": null,
        "gate": null,
        "taskRole": null,
        "kind": "regular"
      },
      {
        "id": "阿米亚小镇",
        "name": "阿米亚小镇",
        "region": "东区",
        "near": [
          "小镇1号位",
          "小镇2号位",
          "酒店1号位"
        ],
        "adj": [
          "标杆任务点",
          "小火车站",
          "溪谷岩洞",
          "钻石皇后酒店"
        ],
        "containers": [
          {
            "id": "tool_box",
            "count": 1
          },
          {
            "id": "premium_suitcase",
            "count": 1
          },
          {
            "id": "cement_truck",
            "count": 1
          },
          {
            "id": "manhole",
            "count": 1
          },
          {
            "id": "bird_egg",
            "count": 1
          },
          {
            "id": "lab_coat",
            "count": 1
          },
          {
            "id": "travel_bag",
            "count": 1
          }
        ],
        "insurance": {},
        "outdoor": {
          "chance": 0.2,
          "redOnly": false,
          "slots": [],
          "categories": []
        },
        "note": "非任务点、非撤离点",
        "x": 72,
        "y": 55,
        "extraction": null,
        "gate": null,
        "taskRole": null,
        "kind": "regular"
      },
      {
        "id": "小火车站",
        "name": "小火车站",
        "region": "东区",
        "near": [
          "小火车站位",
          "荒村位"
        ],
        "adj": [
          "阿米亚小镇",
          "荒废村庄"
        ],
        "containers": [
          {
            "id": "medical_bag",
            "count": 1
          },
          {
            "id": "premium_suitcase",
            "count": 1
          },
          {
            "id": "manhole",
            "count": 1
          }
        ],
        "insurance": {
          "none": 1
        },
        "outdoor": {
          "chance": 0.1,
          "redOnly": false,
          "slots": [],
          "categories": []
        },
        "note": "非任务点、非撤离点",
        "x": 84,
        "y": 62,
        "extraction": null,
        "gate": null,
        "taskRole": null,
        "kind": "regular"
      },
      {
        "id": "荒废村庄",
        "name": "荒废村庄",
        "region": "东区",
        "near": [
          "荒村位",
          "小火车站位",
          "乌姆河丢包撤离点"
        ],
        "adj": [
          "阿米亚小镇",
          "小火车站",
          "村庄撤离点"
        ],
        "containers": [
          {
            "id": "medical_pile",
            "count": 1
          },
          {
            "id": "tool_box",
            "count": 1
          },
          {
            "id": "express_box",
            "count": 1
          },
          {
            "id": "tool_cabinet",
            "count": 1
          },
          {
            "id": "bird_egg",
            "count": 1
          }
        ],
        "insurance": {
          "none": 1
        },
        "outdoor": {
          "chance": 0.1,
          "redOnly": false,
          "slots": [],
          "categories": []
        },
        "note": "非任务点、非撤离点",
        "x": 88,
        "y": 48,
        "extraction": null,
        "gate": null,
        "taskRole": null,
        "kind": "regular"
      },
      {
        "id": "钻石皇后酒店",
        "name": "钻石皇后酒店",
        "region": "南区",
        "near": [
          "酒店1号位",
          "蓝港2号位"
        ],
        "adj": [
          "检查站",
          "蓝港码头",
          "阿米亚小镇",
          "任务撤离点"
        ],
        "containers": [
          {
            "id": "bird_egg",
            "count": 1
          },
          {
            "id": "pc",
            "count": 1
          },
          {
            "id": "lab_coat",
            "count": 1
          },
          {
            "id": "suitcase",
            "count": 1
          },
          {
            "id": "premium_suitcase",
            "count": 1
          },
          {
            "id": "tool_box",
            "count": 1
          },
          {
            "id": "tool_cabinet",
            "count": 1
          },
          {
            "id": "travel_bag",
            "count": 1
          }
        ],
        "insurance": {
          "pc": 0.6,
          "big": 0.4
        },
        "outdoor": {
          "chance": 0.2,
          "redOnly": false,
          "slots": [],
          "categories": []
        },
        "note": "非任务点、非撤离点",
        "x": 72,
        "y": 78,
        "extraction": null,
        "gate": null,
        "taskRole": null,
        "kind": "regular"
      },
      {
        "id": "检查站",
        "name": "检查站",
        "region": "南区",
        "near": [
          "检查站1号位",
          "坠机1号位"
        ],
        "adj": [
          "钻石皇后酒店",
          "坠机之地",
          "任务撤离点"
        ],
        "containers": [
          {
            "id": "express_box",
            "count": 1
          },
          {
            "id": "lab_coat",
            "count": 1
          },
          {
            "id": "tool_box",
            "count": 1
          },
          {
            "id": "premium_suitcase",
            "count": 1
          }
        ],
        "insurance": {
          "none": 1
        },
        "outdoor": {
          "chance": 0.1,
          "redOnly": false,
          "slots": [],
          "categories": []
        },
        "note": "非任务点、非撤离点",
        "x": 55,
        "y": 82,
        "extraction": null,
        "gate": null,
        "taskRole": null,
        "kind": "regular"
      },
      {
        "id": "蓝港码头",
        "name": "蓝港码头",
        "region": "南区",
        "near": [
          "蓝港1号位",
          "蓝港2号位"
        ],
        "adj": [
          "钻石皇后酒店",
          "乌姆河丢包撤离点",
          "荒废村庄"
        ],
        "containers": [
          {
            "id": "premium_suitcase",
            "count": 1
          },
          {
            "id": "pc_case",
            "count": 1
          },
          {
            "id": "travel_bag",
            "count": 1
          },
          {
            "id": "medical_bag",
            "count": 1
          },
          {
            "id": "bird_egg",
            "count": 1
          }
        ],
        "insurance": {
          "none": 0.6,
          "pc": 0.4
        },
        "outdoor": {
          "chance": 0.2,
          "redOnly": false,
          "slots": [],
          "categories": []
        },
        "note": "非任务点、非撤离点",
        "x": 85,
        "y": 88,
        "extraction": null,
        "gate": null,
        "taskRole": null,
        "kind": "regular"
      },
      {
        "id": "峡间撤离点",
        "name": "峡间撤离点",
        "region": "西区",
        "near": [],
        "adj": [
          "加尔比旧址",
          "沙径牧场",
          "坠机之地"
        ],
        "containers": [],
        "insurance": {
          "none": 1
        },
        "outdoor": {
          "chance": 0,
          "redOnly": false,
          "slots": [],
          "categories": []
        },
        "note": "撤离点；西区落地队伍禁止使用；搜刮不可用；主场为蹲撤离伏击；撤离 ID=west-normal",
        "x": 20,
        "y": 15,
        "extraction": "lb-gap",
        "gate": null,
        "taskRole": null,
        "kind": "extraction"
      },
      {
        "id": "牧场丢包撤离点",
        "name": "牧场丢包撤离点",
        "region": "西区",
        "near": [],
        "adj": [
          "沙径牧场",
          "坠机之地"
        ],
        "containers": [],
        "insurance": {
          "none": 1
        },
        "outdoor": {
          "chance": 0,
          "redOnly": false,
          "slots": [],
          "categories": []
        },
        "note": "丢包撤离点；搜刮不可用；西区落地队伍禁止使用；撤离条件=丢弃背包(背包物资全清，保险箱保留)；搜刮不可用；撤离ID=dro",
        "x": 18,
        "y": 65,
        "extraction": "lb-pasture-drop",
        "gate": null,
        "taskRole": null,
        "kind": "extraction"
      },
      {
        "id": "村庄撤离点",
        "name": "村庄撤离点",
        "region": "东区",
        "near": [],
        "adj": [
          "荒废村庄",
          "小火车站"
        ],
        "containers": [],
        "insurance": {
          "none": 1
        },
        "outdoor": {
          "chance": 0,
          "redOnly": false,
          "slots": [],
          "categories": []
        },
        "note": "撤离点；东区落地队伍禁止使用；搜刮不可用；主场为蹲撤离伏击；撤离 ID=west-normal",
        "x": 93,
        "y": 42,
        "extraction": "lb-village",
        "gate": null,
        "taskRole": null,
        "kind": "extraction"
      },
      {
        "id": "乌姆河丢包撤离点",
        "name": "乌姆河丢包撤离点",
        "region": "东区",
        "near": [],
        "adj": [
          "蓝港码头",
          "荒废村庄"
        ],
        "containers": [],
        "insurance": {
          "none": 1
        },
        "outdoor": {
          "chance": 0,
          "redOnly": false,
          "slots": [],
          "categories": []
        },
        "note": "丢包撤离点；搜刮不可用；西区落地队伍禁止使用；撤离条件=丢弃背包(背包物资全清，保险箱保留)；搜刮不可用；撤离ID=dro",
        "x": 94,
        "y": 78,
        "extraction": "lb-river-drop",
        "gate": null,
        "taskRole": null,
        "kind": "extraction"
      },
      {
        "id": "任务撤离点",
        "name": "任务撤离点",
        "region": "南区",
        "near": [],
        "adj": [
          "检查站",
          "钻石皇后酒店",
          "蓝港码头"
        ],
        "containers": [],
        "insurance": {
          "none": 1
        },
        "outdoor": {
          "chance": 0,
          "redOnly": false,
          "slots": [],
          "categories": []
        },
        "note": "撤离点；撤离条件=已接取并完成本局标杆任务；搜刮不可用；撤离ID=task",
        "x": 68,
        "y": 92,
        "extraction": "lb-task",
        "gate": null,
        "taskRole": null,
        "kind": "extraction"
      },
      {
        "id": "火车拉闸撤离点",
        "name": "火车拉闸撤离点",
        "region": "北区",
        "near": [],
        "adj": [
          "超星车站"
        ],
        "containers": [],
        "insurance": {
          "big": 1
        },
        "outdoor": {
          "chance": 0,
          "redOnly": false,
          "slots": [],
          "categories": []
        },
        "note": "撤离点，撤离条件=超星车站拉闸；搜刮不可用；撤离ID=gate",
        "x": 50,
        "y": 15,
        "extraction": "lb-train",
        "gate": null,
        "taskRole": null,
        "kind": "extraction"
      },
      {
        "id": "旧址1号位",
        "name": "旧址1号位",
        "region": "西区",
        "near": [
          "庄园1号位",
          "牧场2号位"
        ],
        "adj": [
          "加尔比旧址",
          "小型庄园",
          "沙径牧场"
        ],
        "containers": [],
        "insurance": {
          "none": 1
        },
        "outdoor": {
          "chance": 0.0,
          "redOnly": false,
          "slots": [],
          "categories": []
        },
        "note": "位于加尔比旧址内部，非任务点、非撤离点",
        "x": 13,
        "y": 25,
        "extraction": null,
        "gate": null,
        "taskRole": null,
        "kind": "landing"
      },
      {
        "id": "庄园1号位",
        "name": "庄园1号位",
        "region": "西区",
        "near": [
          "旧址1号位",
          "变电站2号位"
        ],
        "adj": [
          "小型庄园",
          "世外桃源",
          "变电站"
        ],
        "containers": [],
        "insurance": {
          "none": 1
        },
        "outdoor": {
          "chance": 0.0,
          "redOnly": false,
          "slots": [],
          "categories": []
        },
        "note": "位于小型庄园内部，非任务点、非撤离点",
        "x": 20,
        "y": 33,
        "extraction": null,
        "gate": null,
        "taskRole": null,
        "kind": "landing"
      },
      {
        "id": "变电站1号位",
        "name": "变电站1号位",
        "region": "西区",
        "near": [
          "变电站2号位"
        ],
        "adj": [
          "变电站",
          "超星车站"
        ],
        "containers": [],
        "insurance": {
          "none": 1
        },
        "outdoor": {
          "chance": 0.0,
          "redOnly": false,
          "slots": [],
          "categories": []
        },
        "note": "变电站上方，非任务点、非撤离点",
        "x": 35,
        "y": 22,
        "extraction": null,
        "gate": null,
        "taskRole": null,
        "kind": "landing"
      },
      {
        "id": "变电站2号位",
        "name": "变电站2号位",
        "region": "西区",
        "near": [
          "庄园1号位",
          "变电站1号位"
        ],
        "adj": [
          "变电站",
          "超星车站"
        ],
        "containers": [],
        "insurance": {
          "none": 1
        },
        "outdoor": {
          "chance": 0.0,
          "redOnly": false,
          "slots": [],
          "categories": []
        },
        "note": "变电站左方，非任务点、非撤离点",
        "x": 32,
        "y": 33,
        "extraction": null,
        "gate": null,
        "taskRole": null,
        "kind": "landing"
      },
      {
        "id": "超星车站1号位",
        "name": "超星车站1号位",
        "region": "西区",
        "near": [
          "雷达站1号位",
          "雷达站2号位"
        ],
        "adj": [
          "超星车站",
          "雷达站"
        ],
        "containers": [],
        "insurance": {
          "none": 1
        },
        "outdoor": {
          "chance": 0.0,
          "redOnly": false,
          "slots": [],
          "categories": []
        },
        "note": "超星车站内部，非任务点、非撤离点",
        "x": 46,
        "y": 17,
        "extraction": null,
        "gate": null,
        "taskRole": null,
        "kind": "landing"
      },
      {
        "id": "雷达站1号位",
        "name": "雷达站1号位",
        "region": "西区",
        "near": [
          "超星车站1号位",
          "雷达站2号位"
        ],
        "adj": [
          "雷达站",
          "超星车站"
        ],
        "containers": [],
        "insurance": {
          "none": 1
        },
        "outdoor": {
          "chance": 0.0,
          "redOnly": false,
          "slots": [],
          "categories": []
        },
        "note": "雷达站左方，非任务点、非撤离点",
        "x": 57,
        "y": 12,
        "extraction": null,
        "gate": null,
        "taskRole": null,
        "kind": "landing"
      },
      {
        "id": "牧场1号位",
        "name": "牧场1号位",
        "region": "西区",
        "near": [
          "牧场2号位",
          "坠机1号位",
          "检查站1号位"
        ],
        "adj": [
          "沙径牧场",
          "坠机之地",
          "检查站"
        ],
        "containers": [],
        "insurance": {
          "none": 1
        },
        "outdoor": {
          "chance": 0.0,
          "redOnly": false,
          "slots": [],
          "categories": []
        },
        "note": "沙径牧场内部，非任务点、非撤离点",
        "x": 15,
        "y": 50,
        "extraction": null,
        "gate": null,
        "taskRole": null,
        "kind": "landing"
      },
      {
        "id": "牧场2号位",
        "name": "牧场2号位",
        "region": "西区",
        "near": [
          "牧场1号位",
          "旧址1号位",
          "坠机1号位"
        ],
        "adj": [
          "沙径牧场",
          "加尔比旧址",
          "坠机之地"
        ],
        "containers": [],
        "insurance": {
          "none": 1
        },
        "outdoor": {
          "chance": 0.0,
          "redOnly": false,
          "slots": [],
          "categories": []
        },
        "note": "沙径牧场上方，非任务点、非撤离点",
        "x": 22,
        "y": 60,
        "extraction": null,
        "gate": null,
        "taskRole": null,
        "kind": "landing"
      },
      {
        "id": "坠机1号位",
        "name": "坠机1号位",
        "region": "西区",
        "near": [
          "牧场1号位",
          "牧场2号位",
          "检查站1号位"
        ],
        "adj": [
          "坠机之地",
          "沙径牧场",
          "检查站"
        ],
        "containers": [],
        "insurance": {
          "none": 1
        },
        "outdoor": {
          "chance": 0.0,
          "redOnly": false,
          "slots": [],
          "categories": []
        },
        "note": "坠机之地左上方，非任务点、非撤离点",
        "x": 8,
        "y": 62,
        "extraction": null,
        "gate": null,
        "taskRole": null,
        "kind": "landing"
      },
      {
        "id": "检查站1号位",
        "name": "检查站1号位",
        "region": "西区",
        "near": [
          "坠机1号位",
          "牧场1号位"
        ],
        "adj": [
          "检查站",
          "钻石皇后酒店",
          "沙径牧场",
          "坠机之地"
        ],
        "containers": [],
        "insurance": {
          "none": 1
        },
        "outdoor": {
          "chance": 0.0,
          "redOnly": false,
          "slots": [],
          "categories": []
        },
        "note": "检查站左方，非任务点、非撤离点",
        "x": 50,
        "y": 75,
        "extraction": null,
        "gate": null,
        "taskRole": null,
        "kind": "landing"
      },
      {
        "id": "雷达站2号位",
        "name": "雷达站2号位",
        "region": "东区",
        "near": [
          "雷达站1号位",
          "超星车站1号位",
          "储藏站1号位"
        ],
        "adj": [
          "雷达站",
          "储藏站",
          "超星车站",
          "标杆任务点"
        ],
        "containers": [],
        "insurance": {
          "none": 1
        },
        "outdoor": {
          "chance": 0.0,
          "redOnly": false,
          "slots": [],
          "categories": []
        },
        "note": "雷达站下方，非任务点、非撤离点",
        "x": 58,
        "y": 25,
        "extraction": null,
        "gate": null,
        "taskRole": null,
        "kind": "landing"
      },
      {
        "id": "储藏站1号位",
        "name": "储藏站1号位",
        "region": "东区",
        "near": [
          "雷达站2号位"
        ],
        "adj": [
          "储藏站",
          "溪谷岩洞",
          "标杆任务点"
        ],
        "containers": [],
        "insurance": {
          "none": 1
        },
        "outdoor": {
          "chance": 0.0,
          "redOnly": false,
          "slots": [],
          "categories": []
        },
        "note": "储藏站内部，必刷两队，非任务点、非撤离点",
        "x": 62,
        "y": 30,
        "extraction": null,
        "gate": null,
        "taskRole": null,
        "kind": "landing"
      },
      {
        "id": "小镇1号位",
        "name": "小镇1号位",
        "region": "东区",
        "near": [
          "小镇2号位",
          "酒店1号位"
        ],
        "adj": [
          "阿米亚小镇",
          "溪谷岩洞"
        ],
        "containers": [],
        "insurance": {
          "none": 1
        },
        "outdoor": {
          "chance": 0.0,
          "redOnly": false,
          "slots": [],
          "categories": []
        },
        "note": "阿米亚小镇上方，非任务点、非撤离点",
        "x": 68,
        "y": 50,
        "extraction": null,
        "gate": null,
        "taskRole": null,
        "kind": "landing"
      },
      {
        "id": "小镇2号位",
        "name": "小镇2号位",
        "region": "东区",
        "near": [
          "小镇2号位",
          "酒店1号位",
          "小火车站位"
        ],
        "adj": [
          "阿米亚小镇",
          "小火车站"
        ],
        "containers": [],
        "insurance": {
          "none": 1
        },
        "outdoor": {
          "chance": 0.0,
          "redOnly": false,
          "slots": [],
          "categories": []
        },
        "note": "阿米亚小镇右方，非任务点、非撤离点",
        "x": 76,
        "y": 50,
        "extraction": null,
        "gate": null,
        "taskRole": null,
        "kind": "landing"
      },
      {
        "id": "酒店1号位",
        "name": "酒店1号位",
        "region": "东区",
        "near": [
          "小镇1号位",
          "蓝港2号位"
        ],
        "adj": [
          "钻石皇后酒店",
          "阿米亚小镇",
          "标杆任务点"
        ],
        "containers": [],
        "insurance": {
          "none": 1
        },
        "outdoor": {
          "chance": 0.0,
          "redOnly": false,
          "slots": [],
          "categories": []
        },
        "note": "钻石皇后酒店右上方，非任务点、非撤离点",
        "x": 68,
        "y": 70,
        "extraction": null,
        "gate": null,
        "taskRole": null,
        "kind": "landing"
      },
      {
        "id": "小火车站位",
        "name": "小火车站位",
        "region": "东区",
        "near": [
          "荒村位",
          "小镇2号位"
        ],
        "adj": [
          "小火车站",
          "荒废村庄"
        ],
        "containers": [],
        "insurance": {
          "none": 1
        },
        "outdoor": {
          "chance": 0.0,
          "redOnly": false,
          "slots": [],
          "categories": []
        },
        "note": "小火车站内部，非任务点、非撤离点",
        "x": 80,
        "y": 58,
        "extraction": null,
        "gate": null,
        "taskRole": null,
        "kind": "landing"
      },
      {
        "id": "荒村位",
        "name": "荒村位",
        "region": "东区",
        "near": [
          "小火车站位"
        ],
        "adj": [
          "荒废村庄",
          "村庄撤离点",
          "小火车站"
        ],
        "containers": [],
        "insurance": {
          "none": 1
        },
        "outdoor": {
          "chance": 0.0,
          "redOnly": false,
          "slots": [],
          "categories": []
        },
        "note": "荒废村庄内部，非任务点、非撤离点",
        "x": 86,
        "y": 42,
        "extraction": null,
        "gate": null,
        "taskRole": null,
        "kind": "landing"
      },
      {
        "id": "蓝港1号位",
        "name": "蓝港1号位",
        "region": "东区",
        "near": [
          "蓝港2号位"
        ],
        "adj": [
          "蓝港码头",
          "乌姆河丢包撤离点",
          "钻石皇后酒店"
        ],
        "containers": [],
        "insurance": {
          "none": 1
        },
        "outdoor": {
          "chance": 0.0,
          "redOnly": false,
          "slots": [],
          "categories": []
        },
        "note": "蓝港码头左方，非任务点、非撤离点",
        "x": 78,
        "y": 82,
        "extraction": null,
        "gate": null,
        "taskRole": null,
        "kind": "landing"
      },
      {
        "id": "蓝港2号位",
        "name": "蓝港2号位",
        "region": "东区",
        "near": [
          "蓝港1号位",
          "酒店1号位"
        ],
        "adj": [
          "蓝港码头",
          "钻石皇后酒店"
        ],
        "containers": [],
        "insurance": {
          "none": 1
        },
        "outdoor": {
          "chance": 0.0,
          "redOnly": false,
          "slots": [],
          "categories": []
        },
        "note": "蓝港码头上方，非任务点、非撤离点",
        "x": 90,
        "y": 82,
        "extraction": null,
        "gate": null,
        "taskRole": null,
        "kind": "landing"
      }
    ],
    "extractions": [
      {
        "id": "lb-gap",
        "name": "峡间撤离点",
        "type": "zone",
        "bannedZone": "west",
        "condition": "本局落地分区不是西区",
        "location": "峡间撤离点"
      },
      {
        "id": "lb-pasture-drop",
        "name": "牧场丢包撤离点",
        "type": "drop",
        "bannedZone": "west",
        "condition": "丢弃背包内全部物资（保险箱保留）",
        "location": "牧场丢包撤离点"
      },
      {
        "id": "lb-village",
        "name": "村庄撤离点",
        "type": "zone",
        "bannedZone": "east",
        "condition": "本局落地分区不是东区",
        "location": "村庄撤离点"
      },
      {
        "id": "lb-river-drop",
        "name": "乌姆河丢包撤离点",
        "type": "drop",
        "bannedZone": "east",
        "condition": "丢弃背包内全部物资（保险箱保留）",
        "location": "乌姆河丢包撤离点"
      },
      {
        "id": "lb-task",
        "name": "任务撤离点",
        "type": "task",
        "condition": "完成铁穹行动",
        "location": "任务撤离点"
      },
      {
        "id": "lb-train",
        "name": "火车拉闸撤离点",
        "type": "gate",
        "gateKey": "train",
        "condition": "在超星车站拉闸",
        "location": "火车拉闸撤离点"
      }
    ],
    "sites": [
      {
        "name": "旧址1号位",
        "anchor": "加尔比旧址",
        "landingSide": "west"
      },
      {
        "name": "庄园1号位",
        "anchor": "小型庄园",
        "landingSide": "west"
      },
      {
        "name": "变电站1号位",
        "anchor": "变电站",
        "landingSide": "west"
      },
      {
        "name": "变电站2号位",
        "anchor": "变电站",
        "landingSide": "west"
      },
      {
        "name": "超星车站1号位",
        "anchor": "超星车站",
        "landingSide": "west"
      },
      {
        "name": "雷达站1号位",
        "anchor": "雷达站",
        "landingSide": "west"
      },
      {
        "name": "雷达站2号位",
        "anchor": "雷达站",
        "landingSide": "east"
      },
      {
        "name": "储藏站1号位",
        "anchor": "储藏站",
        "landingSide": "east"
      },
      {
        "name": "小镇1号位",
        "anchor": "阿米亚小镇",
        "landingSide": "east"
      },
      {
        "name": "小镇2号位",
        "anchor": "阿米亚小镇",
        "landingSide": "east"
      },
      {
        "name": "酒店1号位",
        "anchor": "钻石皇后酒店",
        "landingSide": "east"
      },
      {
        "name": "小火车站位",
        "anchor": "小火车站",
        "landingSide": "east"
      },
      {
        "name": "荒村位",
        "anchor": "荒废村庄",
        "landingSide": "east"
      },
      {
        "name": "蓝港1号位",
        "anchor": "蓝港码头",
        "landingSide": "east"
      },
      {
        "name": "蓝港2号位",
        "anchor": "蓝港码头",
        "landingSide": "east"
      },
      {
        "name": "检查站1号位",
        "anchor": "检查站",
        "landingSide": "west"
      },
      {
        "name": "牧场1号位",
        "anchor": "沙径牧场",
        "landingSide": "west"
      },
      {
        "name": "牧场2号位",
        "anchor": "沙径牧场",
        "landingSide": "west"
      },
      {
        "name": "坠机1号位",
        "anchor": "坠机之地",
        "landingSide": "west"
      }
    ],
    "landingGroups": [
      {
        "name": "旧址/庄园/变电站",
        "count": 2,
        "sites": [
          "旧址1号位",
          "庄园1号位",
          "变电站1号位",
          "变电站2号位"
        ]
      },
      {
        "name": "牧场/坠机/检查站",
        "count": 2,
        "sites": [
          "牧场1号位",
          "牧场2号位",
          "坠机1号位",
          "检查站1号位"
        ]
      },
      {
        "name": "超星/雷达/储藏",
        "count": 2,
        "sites": [
          "超星车站1号位",
          "雷达站1号位",
          "雷达站2号位",
          "储藏站1号位"
        ]
      },
      {
        "name": "酒店/小镇",
        "count": 2,
        "sites": [
          "酒店1号位",
          "小镇1号位",
          "小镇2号位"
        ]
      },
      {
        "name": "蓝港",
        "count": 1,
        "sites": [
          "蓝港1号位",
          "蓝港2号位"
        ]
      },
      {
        "name": "小火车/荒村",
        "count": 1,
        "sites": [
          "小火车站位",
          "荒村位"
        ]
      }
    ],
    "landing": {
      "west": [
        {
          "name": "旧址1号位",
          "anchor": "加尔比旧址",
          "landingSide": "west"
        },
        {
          "name": "庄园1号位",
          "anchor": "小型庄园",
          "landingSide": "west"
        },
        {
          "name": "变电站1号位",
          "anchor": "变电站",
          "landingSide": "west"
        },
        {
          "name": "变电站2号位",
          "anchor": "变电站",
          "landingSide": "west"
        },
        {
          "name": "超星车站1号位",
          "anchor": "超星车站",
          "landingSide": "west"
        },
        {
          "name": "雷达站1号位",
          "anchor": "雷达站",
          "landingSide": "west"
        },
        {
          "name": "检查站1号位",
          "anchor": "检查站",
          "landingSide": "west"
        },
        {
          "name": "牧场1号位",
          "anchor": "沙径牧场",
          "landingSide": "west"
        },
        {
          "name": "牧场2号位",
          "anchor": "沙径牧场",
          "landingSide": "west"
        },
        {
          "name": "坠机1号位",
          "anchor": "坠机之地",
          "landingSide": "west"
        }
      ],
      "east": [
        {
          "name": "雷达站2号位",
          "anchor": "雷达站",
          "landingSide": "east"
        },
        {
          "name": "储藏站1号位",
          "anchor": "储藏站",
          "landingSide": "east"
        },
        {
          "name": "小镇1号位",
          "anchor": "阿米亚小镇",
          "landingSide": "east"
        },
        {
          "name": "小镇2号位",
          "anchor": "阿米亚小镇",
          "landingSide": "east"
        },
        {
          "name": "酒店1号位",
          "anchor": "钻石皇后酒店",
          "landingSide": "east"
        },
        {
          "name": "小火车站位",
          "anchor": "小火车站",
          "landingSide": "east"
        },
        {
          "name": "荒村位",
          "anchor": "荒废村庄",
          "landingSide": "east"
        },
        {
          "name": "蓝港1号位",
          "anchor": "蓝港码头",
          "landingSide": "east"
        },
        {
          "name": "蓝港2号位",
          "anchor": "蓝港码头",
          "landingSide": "east"
        }
      ]
    },
    "boss": {
      "name": "雷斯",
      "locations": [
        "雷达站",
        "钻石皇后酒店"
      ],
      "spawnChance": 1,
      "loot": "assault",
      "knife": {
        "killChance": 0.3,
        "flesh": [
          50,
          80
        ],
        "armor": [
          0,
          0
        ]
      },
      "standard": {
        "killChance": 0.8,
        "flesh": [
          20,
          50
        ],
        "armor": [
          20,
          50
        ]
      },
      "assault": {
        "killChance": 1,
        "flesh": [
          20,
          50
        ],
        "armor": [
          20,
          30
        ]
      }
    },
    "task": {
      "id": "iron",
      "name": "铁穹行动",
      "board": "标杆任务点",
      "hold": "标杆任务点",
      "place": "储藏站",
      "reward": "储藏站内部",
      "rewardContainers": [
        {
          "id": "server",
          "count": 2
        },
        {
          "id": "air_storage",
          "count": 2
        },
        {
          "id": "pc",
          "count": 2
        }
      ]
    },
    "freeSpawn": {
      "adminPair": [
        "",
        ""
      ],
      "locations": []
    },
    "coreArea": {
      "locations": [],
      "actionEventChance": 0,
      "actionEventSplit": {
        "counter": 0.5,
        "rat": 0.5
      }
    },
    "keyRooms": [
      {
        "id": "lb-station-ticket",
        "name": "车站售票室",
        "card": "车站售票室",
        "location": "小火车站",
        "map": "longbow",
        "containers": [
          {
            "id": "pc_case",
            "count": 1
          },
          {
            "id": "suitcase",
            "count": 1
          },
          {
            "id": "tool_cabinet",
            "count": 1
          }
        ],
        "outdoor": []
      },
      {
        "id": "lb-pasture-office",
        "name": "牧场管理房",
        "card": "牧场管理房",
        "location": "沙径牧场",
        "map": "longbow",
        "containers": [
          {
            "id": "travel_bag",
            "count": 1
          },
          {
            "id": "medical_bag",
            "count": 1
          },
          {
            "id": "tool_cabinet",
            "count": 1
          }
        ],
        "outdoor": []
      },
      {
        "id": "lb-checkpoint-store",
        "name": "检查站库房",
        "card": "检查站库房",
        "location": "检查站",
        "map": "longbow",
        "containers": [
          {
            "id": "premium_box",
            "count": 2
          },
          {
            "id": "lab_coat",
            "count": 1
          }
        ],
        "outdoor": []
      },
      {
        "id": "lb-transport-meeting",
        "name": "运输机会议室",
        "card": "运输机会议室",
        "location": "坠机之地",
        "map": "longbow",
        "containers": [
          {
            "id": "medical_bag",
            "count": 2
          },
          {
            "id": "lab_coat",
            "count": 1
          },
          {
            "id": "suitcase",
            "count": 1
          }
        ],
        "outdoor": [
          {
            "kind": "item",
            "categories": [
              "医疗道具"
            ],
            "qualityWeights": {
              "purple": 0.6,
              "gold": 0.3,
              "red": 0.1
            }
          }
        ]
      },
      {
        "id": "lb-town-restaurant",
        "name": "小镇餐厅",
        "card": "小镇餐厅",
        "location": "阿米亚小镇",
        "map": "longbow",
        "containers": [
          {
            "id": "small_safe",
            "count": 1
          },
          {
            "id": "suitcase",
            "count": 1
          }
        ],
        "outdoor": [
          {
            "kind": "fixed",
            "name": "奥莉维亚香槟",
            "chance": 0.3
          }
        ]
      },
      {
        "id": "lb-hotel-diamond",
        "name": "酒店方片房",
        "card": "酒店方片房",
        "location": "钻石皇后酒店",
        "map": "longbow",
        "containers": [
          {
            "id": "premium_suitcase",
            "count": 2
          },
          {
            "id": "suitcase",
            "count": 1
          }
        ],
        "outdoor": [
          {
            "kind": "choice",
            "options": [
              {
                "kind": "fixed",
                "name": "名贵机械表",
                "chance": 0.3
              },
              {
                "kind": "item",
                "categories": [
                  "工艺藏品"
                ],
                "qualityWeights": {
                  "purple": 0.6,
                  "gold": 0.3,
                  "red": 0.1
                }
              }
            ]
          },
          {
            "kind": "choice",
            "options": [
              {
                "kind": "fixed",
                "name": "名贵机械表",
                "chance": 0.3
              },
              {
                "kind": "item",
                "categories": [
                  "工艺藏品"
                ],
                "qualityWeights": {
                  "purple": 0.6,
                  "gold": 0.3,
                  "red": 0.1
                }
              }
            ]
          },
          {
            "kind": "choice",
            "options": [
              {
                "kind": "fixed",
                "name": "名贵机械表",
                "chance": 0.3
              },
              {
                "kind": "item",
                "categories": [
                  "工艺藏品"
                ],
                "qualityWeights": {
                  "purple": 0.6,
                  "gold": 0.3,
                  "red": 0.1
                }
              }
            ]
          }
        ]
      },
      {
        "id": "lb-hotel-spade",
        "name": "酒店黑桃房",
        "card": "酒店黑桃房",
        "location": "钻石皇后酒店",
        "map": "longbow",
        "containers": [
          {
            "id": "pc",
            "count": 1
          },
          {
            "id": "pc_case",
            "count": 1
          },
          {
            "id": "lab_coat",
            "count": 1
          },
          {
            "id": "medical_bag",
            "count": 1
          }
        ],
        "outdoor": [
          {
            "kind": "item",
            "categories": [
              "工艺藏品"
            ],
            "qualityWeights": {
              "purple": 0.6,
              "gold": 0.3,
              "red": 0.1
            }
          },
          {
            "kind": "item",
            "categories": [
              "工艺藏品"
            ],
            "qualityWeights": {
              "purple": 0.6,
              "gold": 0.3,
              "red": 0.1
            }
          },
          {
            "kind": "item",
            "categories": [
              "工艺藏品"
            ],
            "qualityWeights": {
              "purple": 0.6,
              "gold": 0.3,
              "red": 0.1
            }
          },
          {
            "kind": "card",
            "chance": 1,
            "qualityWeights": {
              "blue": 0.1,
              "purple": 0.4,
              "gold": 0.3,
              "red": 0.2
            }
          }
        ]
      },
      {
        "id": "lb-hotel-general",
        "name": "酒店将军房",
        "card": "酒店将军房",
        "location": "钻石皇后酒店",
        "map": "longbow",
        "containers": [
          {
            "id": "pc",
            "count": 1
          },
          {
            "id": "backpack",
            "count": 1
          },
          {
            "id": "lab_coat",
            "count": 1
          }
        ],
        "outdoor": [
          {
            "kind": "item",
            "categories": [
              "工艺藏品"
            ],
            "qualityWeights": {
              "purple": 0.6,
              "gold": 0.3,
              "red": 0.1
            }
          },
          {
            "kind": "item",
            "categories": [
              "工艺藏品"
            ],
            "qualityWeights": {
              "purple": 0.6,
              "gold": 0.3,
              "red": 0.1
            }
          }
        ]
      },
      {
        "id": "lb-hotel-prince",
        "name": "酒店王子房",
        "card": "酒店王子房",
        "location": "钻石皇后酒店",
        "map": "longbow",
        "containers": [
          {
            "id": "pc",
            "count": 1
          },
          {
            "id": "pc_case",
            "count": 2
          },
          {
            "id": "lab_coat",
            "count": 1
          }
        ],
        "outdoor": [
          {
            "kind": "item",
            "categories": [
              "工艺藏品",
              "电子物品"
            ],
            "qualityWeights": {
              "purple": 0.6,
              "gold": 0.3,
              "red": 0.1
            }
          },
          {
            "kind": "item",
            "categories": [
              "工艺藏品",
              "电子物品"
            ],
            "qualityWeights": {
              "purple": 0.6,
              "gold": 0.3,
              "red": 0.1
            }
          }
        ]
      },
      {
        "id": "lb-hotel-king",
        "name": "酒店国王房",
        "card": "酒店国王房",
        "location": "钻石皇后酒店",
        "map": "longbow",
        "containers": [
          {
            "id": "big_safe",
            "count": 2
          },
          {
            "id": "suitcase",
            "count": 1
          },
          {
            "id": "backpack",
            "count": 1
          }
        ],
        "outdoor": [
          {
            "kind": "item",
            "categories": [
              "工艺藏品"
            ],
            "qualityWeights": {
              "purple": 0.6,
              "gold": 0.3,
              "red": 0.1
            }
          },
          {
            "kind": "item",
            "categories": [
              "工艺藏品"
            ],
            "qualityWeights": {
              "purple": 0.6,
              "gold": 0.3,
              "red": 0.1
            }
          },
          {
            "kind": "card",
            "chance": 1,
            "qualityWeights": {
              "purple": 0.6,
              "gold": 0.3,
              "red": 0.1
            }
          }
        ]
      },
      {
        "id": "lb-radar-meeting",
        "name": "雷达站会议室",
        "card": "雷达站会议室",
        "location": "雷达站",
        "map": "longbow",
        "containers": [
          {
            "id": "suitcase",
            "count": 1
          }
        ],
        "outdoor": [
          {
            "kind": "item",
            "categories": [
              "电子物品"
            ],
            "qualityWeights": {
              "purple": 0.6,
              "gold": 0.3,
              "red": 0.1
            }
          },
          {
            "kind": "item",
            "categories": [
              "电子物品"
            ],
            "qualityWeights": {
              "purple": 0.6,
              "gold": 0.3,
              "red": 0.1
            }
          },
          {
            "kind": "item",
            "categories": [
              "电子物品"
            ],
            "qualityWeights": {
              "purple": 0.6,
              "gold": 0.3,
              "red": 0.1
            }
          },
          {
            "kind": "item",
            "categories": [
              "电子物品"
            ],
            "qualityWeights": {
              "purple": 0.6,
              "gold": 0.3,
              "red": 0.1
            }
          }
        ]
      },
      {
        "id": "lb-lab-office",
        "name": "实验楼办公室",
        "card": "实验楼办公室",
        "location": "雷达站",
        "map": "longbow",
        "containers": [
          {
            "id": "lab_coat",
            "count": 2
          },
          {
            "id": "pc_case",
            "count": 1
          },
          {
            "id": "suitcase",
            "count": 1
          }
        ],
        "outdoor": [
          {
            "kind": "item",
            "categories": [
              "电子物品"
            ],
            "qualityWeights": {
              "purple": 0.6,
              "gold": 0.3,
              "red": 0.1
            }
          },
          {
            "kind": "item",
            "categories": [
              "电子物品"
            ],
            "qualityWeights": {
              "purple": 0.6,
              "gold": 0.3,
              "red": 0.1
            }
          }
        ]
      },
      {
        "id": "lb-lab-archive",
        "name": "实验楼资料室",
        "card": "实验楼资料室",
        "location": "雷达站",
        "map": "longbow",
        "containers": [
          {
            "id": "server",
            "count": 3
          }
        ],
        "outdoor": [
          {
            "kind": "item",
            "categories": [
              "电子物品"
            ],
            "qualityWeights": {
              "purple": 0.6,
              "gold": 0.3,
              "red": 0.1
            }
          },
          {
            "kind": "item",
            "categories": [
              "电子物品"
            ],
            "qualityWeights": {
              "purple": 0.6,
              "gold": 0.3,
              "red": 0.1
            }
          },
          {
            "kind": "item",
            "categories": [
              "电子物品"
            ],
            "qualityWeights": {
              "purple": 0.6,
              "gold": 0.3,
              "red": 0.1
            }
          }
        ]
      },
      {
        "id": "lb-radar-control",
        "name": "雷达站控制室",
        "card": "雷达站控制室",
        "location": "雷达站",
        "map": "longbow",
        "containers": [
          {
            "id": "storage_locker",
            "count": 2
          },
          {
            "id": "lab_coat",
            "count": 1
          },
          {
            "id": "pc_case",
            "count": 1
          }
        ],
        "outdoor": [
          {
            "kind": "item",
            "categories": [
              "电子物品"
            ],
            "qualityWeights": {
              "purple": 0.6,
              "gold": 0.3,
              "red": 0.1
            }
          },
          {
            "kind": "item",
            "categories": [
              "电子物品"
            ],
            "qualityWeights": {
              "purple": 0.6,
              "gold": 0.3,
              "red": 0.1
            }
          }
        ]
      },
      {
        "id": "lb-radar-data",
        "name": "雷达站数据中心",
        "card": "雷达站数据中心",
        "location": "雷达站",
        "map": "longbow",
        "containers": [
          {
            "id": "server",
            "count": 3
          }
        ],
        "outdoor": [
          {
            "kind": "item",
            "categories": [
              "电子物品"
            ],
            "qualityWeights": {
              "purple": 0.6,
              "gold": 0.3,
              "red": 0.1
            }
          },
          {
            "kind": "item",
            "categories": [
              "电子物品"
            ],
            "qualityWeights": {
              "purple": 0.6,
              "gold": 0.3,
              "red": 0.1
            }
          }
        ]
      },
      {
        "id": "lb-radar-drone",
        "name": "雷达站无人机平台",
        "card": "雷达站无人机平台",
        "location": "雷达站",
        "map": "longbow",
        "containers": [
          {
            "id": "air_storage",
            "count": 2
          },
          {
            "id": "big_safe",
            "count": 1
          }
        ],
        "outdoor": [
          {
            "kind": "fixed",
            "name": "军用无人机",
            "chance": 1
          },
          {
            "kind": "fixed",
            "name": "军用无人机",
            "chance": 1
          },
          {
            "kind": "item",
            "categories": [
              "电子物品"
            ],
            "qualityWeights": {
              "purple": 0.6,
              "gold": 0.3,
              "red": 0.1
            }
          },
          {
            "kind": "item",
            "categories": [
              "电子物品"
            ],
            "qualityWeights": {
              "purple": 0.6,
              "gold": 0.3,
              "red": 0.1
            }
          }
        ]
      }
    ],
    "fishing": {
      "exclude": [
        "小型庄园",
        "超星车站",
        "变电站",
        "雷达站",
        "储藏站",
        "小火车站",
        "荒废村庄",
        "钻石皇后酒店"
      ],
      "locations": [
        "加尔比旧址",
        "沙径牧场",
        "坠机之地",
        "世外桃源",
        "储藏站内部",
        "标杆任务点",
        "溪谷岩洞",
        "阿米亚小镇",
        "检查站",
        "蓝港码头"
      ],
      "rods": [
        {
          "id": "beginner",
          "name": "入门钓竿",
          "cost": 0,
          "fish": [
            "青鱼",
            "条纹鲈",
            "长吻象鼻鱼（紫）",
            "长吻象鼻鱼（金）"
          ]
        },
        {
          "id": "lure",
          "name": "路亚竿",
          "cost": 300000,
          "fish": [
            "梭鲈",
            "恩氏多鳍鱼",
            "狗鱼（紫）",
            "狗鱼（金）",
            "虎鱼",
            "镜鲤（紫）",
            "镜鲤（金）",
            "辐射石斑鱼（紫）",
            "辐射石斑鱼（金）",
            "短吻多鳍鱼",
            "北非胡子鲶（紫）",
            "北非胡子鲶（金）"
          ]
        },
        {
          "id": "float",
          "name": "台钓竿",
          "cost": 500000,
          "fish": [
            "红宝石鱼（紫）",
            "红宝石鱼（金）",
            "非洲蝴蝶鱼（紫）",
            "非洲蝴蝶鱼（金）",
            "蓝宝石雷龙鱼"
          ]
        },
        {
          "id": "carbon",
          "name": "高碳路亚竿",
          "cost": 1000000,
          "fish": [
            "幼鲨",
            "大西洋鲑",
            "大眼海鲢",
            "巨型褐鳟",
            "铂金银龙鱼"
          ]
        }
      ],
      "habitats": {
        "青鱼": "all",
        "条纹鲈": "all",
        "梭鲈": "all",
        "恩氏多鳍鱼": "all",
        "狗鱼（紫）": "all",
        "狗鱼（金）": "all",
        "非洲蝴蝶鱼（紫）": "all",
        "非洲蝴蝶鱼（金）": "all",
        "巨型褐鳟": "all",
        "幼鲨": "all",
        "红宝石鱼（紫）": [
          "储藏站内部",
          "溪谷岩洞"
        ],
        "红宝石鱼（金）": [
          "储藏站内部",
          "溪谷岩洞"
        ],
        "短吻多鳍鱼": [
          "储藏站内部",
          "溪谷岩洞"
        ],
        "长吻象鼻鱼（紫）": [
          "储藏站内部",
          "溪谷岩洞"
        ],
        "长吻象鼻鱼（金）": [
          "储藏站内部",
          "溪谷岩洞"
        ],
        "镜鲤（紫）": [
          "储藏站内部",
          "溪谷岩洞"
        ],
        "镜鲤（金）": [
          "储藏站内部",
          "溪谷岩洞"
        ],
        "北非胡子鲶（紫）": [
          "储藏站内部",
          "溪谷岩洞"
        ],
        "北非胡子鲶（金）": [
          "储藏站内部",
          "溪谷岩洞"
        ],
        "辐射石斑鱼（紫）": [
          "储藏站内部",
          "溪谷岩洞"
        ],
        "辐射石斑鱼（金）": [
          "储藏站内部",
          "溪谷岩洞"
        ],
        "蓝宝石雷龙鱼": [
          "储藏站内部",
          "溪谷岩洞"
        ],
        "虎鱼": [
          "储藏站内部",
          "溪谷岩洞"
        ],
        "铂金银龙鱼": [
          "溪谷岩洞"
        ],
        "大西洋鲑": [
          "溪谷岩洞"
        ],
        "大眼海鲢": [
          "溪谷岩洞"
        ]
      }
    },
    "specialOutdoor": {
      "鱼月徽权杖首": {
        "points": [
          "雷达站",
          "溪谷岩洞",
          "阿米亚小镇",
          "钻石皇后酒店",
          "蓝港码头",
          "坠机之地"
        ],
        "chance": 0.02
      },
      "阿尤尔咖啡机": {
        "points": [
          "钻石皇后酒店"
        ],
        "chance": 0.05
      }
    }
  }
};

if (typeof window !== 'undefined') window.DS_MAPS = DS_MAPS;
if (typeof module !== 'undefined' && module.exports) module.exports = DS_MAPS;
