// 云函数入口文件
const cloud = require('wx-server-sdk')

// 初始化云函数
cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const _ = db.command

// 洛克王国蛋组数据
const initialEggGroups = [
  {
    name: "海洋组",
    sprites: ["利灯鱼", "深蓝鲸", "圆号鱼", "龙鱼", "海枝枝", "琉璃水母", "千棘盔", "里拉鳐", "月亮坨", "闪电鳗鱼", "彩蝶鲨", "果冻"]
  },
  {
    name: "昆虫组",
    sprites: ["燃薪虫", "窃光蚊", "风滚暮虫", "铠甲虫", "陨星虫", "花魁蜂后", "捕尘长绒", "食尘短绒", "化蝶", "花衣蝶", "芋香巨角蛛"]
  },
  {
    name: "妖精组",
    sprites: ["粉星星兔", "雪影娃娃", "格兰球", "红帕十字", "小皮球", "酷拉", "雪灵", "黑猫巫师", "朔夜伊芙", "梦悠悠", "梦想三三", "线球", "里拉鳐", "觅卡", "卡洛儿", "叮叮恶魔", "幽影树", "嘟嘟锅", "圆号鱼", "书原虫", "画精灵", "花衣蝶", "迷迷菇怪", "鲁花雷"]
  },
  {
    name: "天空组",
    sprites: ["粉星星兔", "婴顶夫人", "黑羽夫人", "班爷", "锤头鹛", "公平鸽", "跳跳鸟", "帕帕斯卡", "绅士鸡", "武着鸡", "高脚鸩", "泥咀牙", "魔眷鸟", "厉雷惊鸾", "皇家狮鹫", "鸭吉吉", "彩蝶鲨", "花魁蜂后", "凰鸟", "翼龙", "翩翩鸟", "卷毛鸭"]
  },
  {
    name: "拟人组",
    sprites: ["立方人", "雪影娃娃", "九幽菇", "火焰猿", "瞌睡王", "怒目怂猫", "绅士鸡", "武着鸡", "朔夜伊芙", "雪巨人", "白发路路", "魔童巫灵", "厉雷惊鸾", "影狸", "健身猫"]
  },
  {
    name: "植物组",
    sprites: ["奇丽花", "燃薪虫", "格兰球", "海枝枝", "蒲公英娃娃", "幽影树", "蹦蹦花", "伊贝粉粉", "菊花梨", "幻影灵菇", "梅哭菇", "九幽菇", "兽花蕾"]
  },
  {
    name: "动物组",
    sprites: ["月牙雪熊", "恶魔狼", "狼牙猪", "雅丹鬃", "炽心豪狮", "魔力猫", "蹦床松鼠", "白金独角兽", "星光狮", "黑猫巫师", "巨喙针鼹", "爵士鹿", "白发路路", "遁地鼠", "尖啸狐仙", "香迹犬", "针叶巡林", "觅卡", "花影羚羊", "皇家狮鹫", "寒音蛇", "火焰猿", "电狸咩咩", "流流懒", "丝光优优"]
  },
  {
    name: "两栖组",
    sprites: ["卡瓦重", "卷胡巨猴", "海豹船长", "深蓝鲸", "婴顶夫人", "黑羽夫人", "寒音蛇", "嗜波螺", "水泡壳", "石冠王蜥", "鳗尾兽"]
  },
  {
    name: "怪兽组",
    sprites: ["夜枭", "布克棱岩", "圣剑-X", "梦想三三", "古啦多", "火焰猿", "深蓝鲸", "罗隐", "巨喙针鼹", "雪巨人", "烈火守护", "波西多", "寂灭骨龙", "马拉塔", "火神"]
  },
  {
    name: "机械组",
    sprites: ["立方人", "贝古斯", "帕帕斯卡", "机甲小子", "权杖-V", "迷迷菇怪", "声波缇塔", "圣剑-X", "波西多"]
  },
  {
    name: "巨龙组",
    sprites: ["翼龙", "伊兰龙", "龙鱼", "寂灭骨龙"]
  },
  {
    name: "乖乖组",
    sprites: ["小皮球", "魔眷鸟", "化蝶", "卡洛儿", "圣代甜甜"]
  },
  {
    name: "矿石组",
    sprites: ["嗜波螺", "记忆石", "布克棱岩", "巨灵石", "石冠王蜥", "仪式巨像", "记忆亿", "罗隐"]
  },
  {
    name: "精灵组",
    sprites: ["夜枭", "水灵", "幽冥眼", "幻影灵菇", "火神", "荆棘电环", "梦悠悠", "圣代甜甜", "果冻"]
  }
]

// 云函数入口函数
exports.main = async (event, context) => {
  console.log('云函数调用:', event)
  try {
    const { action, data, id } = event
    
    switch (action) {
      case 'getEggGroups':
      case 'getAll':
        return await getEggGroups()
      case 'addEggGroup':
        return await addEggGroup(data)
      case 'updateEggGroup':
      case 'update':
        // 处理前端传递的参数格式
        if (id && event.data) {
          // 前端传递的是 { id, data: { name, pokemons } }
          return await updateEggGroup({ _id: id, ...event.data })
        } else {
          // 传统格式 { data: { _id, name, pokemons } }
          return await updateEggGroup(data || { _id: id, ...event.data })
        }
      case 'deleteEggGroup':
      case 'delete':
        return await deleteEggGroup(data || { _id: id })
      case 'initializeEggGroups':
      case 'init':
        return await initializeEggGroups()
      default:
        return { success: false, message: '未知操作' }
    }
  } catch (error) {
    console.error('云函数错误:', error)
    return { success: false, message: '云函数执行错误', error: error.message, stack: error.stack }
  }
}

// 获取所有蛋组
async function getEggGroups() {
  try {
    console.log('开始获取蛋组数据')
    const result = await db.collection('eggGroups').get()
    console.log('获取蛋组数据成功:', result)
    // 转换数据结构，将sprites字段改为pokemons
    const data = result.data.map(group => ({
      ...group,
      pokemons: group.sprites || []
    }))
    return { success: true, data: data }
  } catch (error) {
    console.error('获取蛋组数据失败:', error)
    return { success: false, message: '获取蛋组数据失败', error: error.message }
  }
}

// 添加蛋组
async function addEggGroup(data) {
  try {
    console.log('开始添加蛋组:', data)
    const result = await db.collection('eggGroups').add({
      data: {
        name: data.name,
        sprites: data.pokemons || data.sprites || [],
        createdAt: new Date(),
        updatedAt: new Date()
      }
    })
    console.log('添加蛋组成功:', result)
    return { success: true, data: result }
  } catch (error) {
    console.error('添加蛋组失败:', error)
    return { success: false, message: '添加蛋组失败', error: error.message }
  }
}

// 更新蛋组
async function updateEggGroup(data) {
  try {
    console.log('开始更新蛋组:', data)
    
    // 检查参数
    if (!data || !data._id) {
      console.error('更新蛋组失败: 缺少必要参数', data)
      return { success: false, message: '更新蛋组失败: 缺少必要参数' }
    }
    
    const result = await db.collection('eggGroups').doc(data._id).update({
      data: {
        name: data.name,
        sprites: data.pokemons || data.sprites || [],
        updatedAt: new Date()
      }
    })
    console.log('更新蛋组成功:', result)
    return { success: true, data: result }
  } catch (error) {
    console.error('更新蛋组失败:', error)
    return { success: false, message: '更新蛋组失败', error: error.message, stack: error.stack }
  }
}

// 删除蛋组
async function deleteEggGroup(data) {
  try {
    console.log('开始删除蛋组:', data)
    const result = await db.collection('eggGroups').doc(data._id).remove()
    console.log('删除蛋组成功:', result)
    return { success: true, data: result }
  } catch (error) {
    console.error('删除蛋组失败:', error)
    return { success: false, message: '删除蛋组失败', error: error.message }
  }
}

// 初始化蛋组数据
async function initializeEggGroups() {
  try {
    console.log('开始初始化蛋组数据')
    
    // 直接添加蛋组数据，不先清空
    console.log('开始逐个添加蛋组数据')
    const addedGroups = []
    
    for (const group of initialEggGroups) {
      console.log(`添加蛋组: ${group.name}`)
      const result = await db.collection('eggGroups').add({
        data: {
          name: group.name,
          sprites: group.sprites,
          createdAt: new Date(),
          updatedAt: new Date()
        }
      })
      console.log(`添加蛋组 ${group.name} 成功:`, result)
      addedGroups.push(group)
    }
    
    console.log('初始化蛋组数据成功')
    return { success: true, message: '蛋组数据初始化成功', data: addedGroups }
  } catch (error) {
    console.error('初始化蛋组数据失败:', error)
    return { success: false, message: '初始化蛋组数据失败', error: error.message }
  }
}