const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})
const db = cloud.database()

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

exports.main = async (event, context) => {
  const { userInfo, openid, nickName, avatarUrl } = event
  
  try {
    let queryCondition = {}
    let updateData = {}
    
    if (openid) {
      queryCondition = { openid: openid }
      if (nickName !== undefined) updateData.nickName = nickName
      if (avatarUrl !== undefined) updateData.avatarUrl = avatarUrl
    } else if (userInfo && userInfo._id) {
      queryCondition = { _id: userInfo._id }
      updateData = {
        nickName: userInfo.nickName,
        gameId: userInfo.gameId,
        bio: userInfo.bio,
        avatarUrl: userInfo.avatarUrl
      }
    } else {
      return {
        success: false,
        error: '缺少用户标识'
      }
    }
    
    updateData.updatedAt = new Date()
    
    if (updateData.avatarUrl && updateData.avatarUrl.startsWith('cloud://')) {
      const imageCheckResult = await checkImageSecurity(updateData.avatarUrl)
      if (imageCheckResult.errCode && imageCheckResult.errCode !== 0) {
        return {
          success: false,
          error: '头像图片包含违规内容，请更换图片'
        }
      }
    }
    
    const userResult = await db.collection('users').where(queryCondition).get()
    if (userResult.data.length === 0) {
      return {
        success: false,
        error: '用户不存在'
      }
    }
    
    const userData = userResult.data[0]
    
    await db.collection('users').doc(userData._id).update({
      data: updateData
    })
    
    const updatedUser = await db.collection('users').doc(userData._id).get()
    
    return {
      success: true,
      data: updatedUser.data
    }
  } catch (error) {
    console.error('更新用户信息失败:', error)
    return {
      success: false,
      error: error.message
    }
  }
}