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
    console.log('收到保存属性图标请求:', event)
    
    const { properties } = event
    
    // 检查 properties 是否存在
    if (!properties || !Array.isArray(properties)) {
      console.error('参数错误，properties 必须是数组')
      return {
        success: false,
        message: '参数错误，properties 必须是数组'
      }
    }
    
    console.log('准备保存的属性图标数量:', properties.length)
    
    // 遍历属性列表，保存或更新每个属性的图标信息
    for (const property of properties) {
      console.log('处理属性:', property.name, property.icon)
      
      try {
        // 查找是否已存在该属性的记录
        const existingProperty = await propertyIconsCollection.where({
          name: property.name
        }).get()
        
        console.log('查询结果:', existingProperty.data)
        
        if (existingProperty.data.length > 0) {
          // 如果已存在，更新记录
          console.log('更新属性:', property.name)
          await propertyIconsCollection.doc(existingProperty.data[0]._id).update({
            data: {
              icon: property.icon,
              updatedAt: new Date()
            }
          })
          console.log('更新成功:', property.name)
        } else {
          // 如果不存在，创建新记录
          console.log('创建属性:', property.name)
          await propertyIconsCollection.add({
            data: {
              name: property.name,
              icon: property.icon,
              createdAt: new Date(),
              updatedAt: new Date()
            }
          })
          console.log('创建成功:', property.name)
        }
      } catch (propertyErr) {
        console.error('处理属性失败:', property.name, propertyErr)
        // 继续处理其他属性，不中断整个过程
      }
    }
    
    console.log('保存属性图标完成')
    return {
      success: true,
      message: '保存成功'
    }
  } catch (err) {
    console.error('保存属性图标失败', err)
    return {
      success: false,
      message: '保存失败: ' + err.message
    }
  }
}