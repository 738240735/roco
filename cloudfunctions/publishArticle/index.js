// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  try {
    const { title, summary, content, coverImage, type, status } = event
    const openid = cloud.getWXContext().OPENID
    
    // 验证参数
    if (!title || !content || !type) {
      return {
        success: false,
        message: '缺少必要参数'
      }
    }
    
    // 发布资讯或攻略
    const result = await db.collection('strategies').add({
      data: {
        title,
        summary: summary || '',
        content,
        coverImage: coverImage || '',
        type, // 'news' 或 'guide'
        status: status || 'published',
        author: openid,
        date: new Date(),
        likes: 0,
        comments: 0,
        collections: 0,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    })
    
    return {
      success: true,
      data: result
    }
  } catch (error) {
    console.error('发布资讯/攻略失败', error)
    return {
      success: false,
      message: '发布失败',
      error
    }
  }
}