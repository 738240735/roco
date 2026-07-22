// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  try {
    const { id, title, summary, content, coverImage, type, status } = event
    
    // 验证参数
    if (!id) {
      return {
        success: false,
        message: '缺少文章ID'
      }
    }
    
    // 准备更新数据
    const updateData = {
      updatedAt: new Date()
    }
    
    if (title) updateData.title = title
    if (summary) updateData.summary = summary
    if (content) updateData.content = content
    if (coverImage) updateData.coverImage = coverImage
    if (type) updateData.type = type
    if (status) updateData.status = status
    
    // 更新文章
    const result = await db.collection('strategies').doc(id).update({
      data: updateData
    })
    
    return {
      success: true,
      data: result
    }
  } catch (error) {
    console.error('编辑资讯/攻略失败', error)
    return {
      success: false,
      message: '编辑失败',
      error
    }
  }
}