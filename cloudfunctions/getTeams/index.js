// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  try {
    const result = await db.collection('teams')
      .orderBy('createdAt', 'desc')
      .get()
    
    // 去重处理，根据阵容名称去重
    const uniqueTeams = []
    const teamNames = new Set()
    
    result.data.forEach(team => {
      if (!teamNames.has(team.name)) {
        teamNames.add(team.name)
        uniqueTeams.push(team)
      }
    })
    
    return {
      success: true,
      data: uniqueTeams
    }
  } catch (error) {
    console.error('获取阵容搭配失败:', error)
    return {
      success: false,
      message: '获取阵容搭配失败'
    }
  }
}