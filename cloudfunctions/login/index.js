const cloud = require('wx-server-sdk')
cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID
  
  try {
    console.log('login - openid:', openid)
    
    const result = await db.collection('users').where({
      openid: openid
    }).get()
    
    if (result.data.length > 0) {
      let userData = result.data[0]
      
      await db.collection('users').doc(userData._id).update({
        data: {
          lastLoginTime: new Date()
        }
      })
      
      userData.openid = openid
      
      return {
        success: true,
        openid: openid,
        user: userData
      }
    } else {
      const newUser = await db.collection('users').add({
        data: {
          openid: openid,
          nickName: '',
          avatarUrl: '',
          creditScore: 100,
          isAdmin: false,
          gameId: '',
          createTime: new Date(),
          lastLoginTime: new Date()
        }
      })
      
      const user = await db.collection('users').doc(newUser._id).get()
      
      return {
        success: true,
        openid: openid,
        user: user.data
      }
    }
  } catch (error) {
    console.error('登录失败:', error)
    return {
      success: false,
      errMsg: error.message
    }
  }
}