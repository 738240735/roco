// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const propertyIconsCollection = db.collection('propertyIcons')

// 云函数入口函数
exports.main = async (event, context) => {
  try {
    // 从数据库中获取所有属性图标信息
    const result = await propertyIconsCollection.get()
    
    return {
      success: true,
      data: result.data
    }
  } catch (err) {
    console.error('获取属性图标失败', err)
    return {
      success: false,
      message: '获取失败'
    }
  }
}