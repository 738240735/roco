// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  try {
    const { id, name, description, pokemons, type } = event
    
    // 验证必填字段
    if (!id || !name || !pokemons || !Array.isArray(pokemons)) {
      return {
        success: false,
        message: '阵容ID、名称和精灵列表为必填项'
      }
    }
    
    // 更新阵容
    const result = await db.collection('teams').doc(id).update({
      data: {
        name: name,
        description: description || '',
        pokemons: pokemons,
        type: type || '常规',
        tips: event.tips || '',
        updatedAt: new Date()
      }
    })
    
    return {
      success: true,
      message: '阵容更新成功',
      data: result
    }
  } catch (error) {
    console.error('更新阵容失败:', error)
    return {
      success: false,
      message: '更新阵容失败'
    }
  }
}