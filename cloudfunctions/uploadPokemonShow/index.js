// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

// 图片内容安全审核
async function checkImageSecurity(fileID) {
  try {
    const result = await cloud.openapi.security.imgSecCheck({
      media: {
        fileId: fileID,
        contentType: 'image/png'
      }
    })
    return result
  } catch (error) {
    return {
      errCode: error.errCode,
      errMsg: error.errMsg
    }
  }
}

// 云函数入口函数
exports.main = async (event, context) => {
  try {
    const { fileID, pokemonId, pokemonName, description } = event
    const userInfo = cloud.getWXContext()
    
    // 验证必填字段
    if (!fileID || !pokemonId) {
      return {
        success: false,
        message: '图片和精灵ID为必填项'
      }
    }
    
    // 图片内容安全审核
    const imageCheckResult = await checkImageSecurity(fileID)
    if (imageCheckResult.errCode && imageCheckResult.errCode !== 0) {
      return {
        success: false,
        message: '图片包含违规内容，请更换图片'
      }
    }
    
    // 保存晒精灵记录
    const result = await db.collection('pokemonShows').add({
      data: {
        fileID: fileID,
        pokemonId: pokemonId,
        pokemonName: pokemonName || '',
        description: description || '',
        userId: userInfo.OPENID,
        userName: userInfo.NICKNAME || '匿名用户',
        avatarUrl: userInfo.AVATARURL || '',
        likes: 0,
        likedUsers: [],
        createdAt: new Date(),
        updatedAt: new Date()
      }
    })
    
    return {
      success: true,
      message: '上传成功',
      data: result
    }
  } catch (error) {
    console.error('上传晒精灵失败:', error)
    return {
      success: false,
      message: '上传失败'
    }
  }
}
