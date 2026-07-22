// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  try {
    const { id, name, number, quality, type, subType, location, characteristics, skills, imageUrls, shinyImageUrls, totalStats, life, attack, spattack, defense, spdefense, speed, personality, ivRecommendation, evolutionMethod } = event
    
    // 验证必填字段
    if (!id) {
      return {
        success: false,
        message: '精灵ID为必填项'
      }
    }
    
    // 检查是否存在
    const existing = await db.collection('pokemons').where({
      _id: id
    }).get()
    
    if (existing.data.length === 0) {
      return {
        success: false,
        message: '精灵不存在'
      }
    }
    
    // 构建更新数据
    const updateData = {
      name: name,
      number: number,
      quality: quality,
      type: type,
      subType: subType,
      location: location,
      characteristics: characteristics,
      skills: skills,
      personality: personality,
      ivRecommendation: ivRecommendation,
      evolutionMethod: evolutionMethod,
      updatedAt: new Date()
    }
    
    // 如果有图片URLs，添加到更新数据中
    if (imageUrls !== undefined) {
      updateData.imageUrls = imageUrls
      updateData.imageUrl = imageUrls && imageUrls.length > 0 ? imageUrls[0] : ''
    }
    
    // 如果有异色图片URLs，添加到更新数据中
    if (shinyImageUrls !== undefined) {
      updateData.shinyImageUrls = shinyImageUrls
    }
    
    // 添加能力值相关字段
    if (totalStats !== undefined && totalStats !== '') {
      updateData.totalStats = totalStats
    }
    if (life !== undefined && life !== '') {
      updateData.life = life
    }
    if (attack !== undefined && attack !== '') {
      updateData.attack = attack
    }
    if (spattack !== undefined && spattack !== '') {
      updateData.spattack = spattack
    }
    if (defense !== undefined && defense !== '') {
      updateData.defense = defense
    }
    if (spdefense !== undefined && spdefense !== '') {
      updateData.spdefense = spdefense
    }
    if (speed !== undefined && speed !== '') {
      updateData.speed = speed
    }
    
    // 更新精灵
    const result = await db.collection('pokemons').doc(id).update({
      data: updateData
    })
    
    return {
      success: true,
      message: '精灵更新成功',
      data: result
    }
  } catch (error) {
    console.error('更新精灵失败:', error)
    return {
      success: false,
      message: '更新精灵失败'
    }
  }
}