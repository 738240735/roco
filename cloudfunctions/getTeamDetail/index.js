// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  try {
    const { id } = event
    
    if (!id) {
      return {
        success: false,
        message: '缺少阵容ID'
      }
    }
    
    const result = await db.collection('teams').doc(id).get()
    
    if (!result.data) {
      return {
        success: false,
        message: '阵容不存在'
      }
    }
    
    const teamData = result.data
    
    // 为团队中的每个精灵获取图片信息
    if (teamData.pokemons && Array.isArray(teamData.pokemons)) {
      for (let i = 0; i < teamData.pokemons.length; i++) {
        const pokemon = teamData.pokemons[i]
        if (pokemon.name && !pokemon.imageUrl) {
          // 从精灵数据库中查找该精灵
          const pokemonResult = await db.collection('pokemons').where({
            name: pokemon.name
          }).get()
          
          if (pokemonResult.data.length > 0) {
            const foundPokemon = pokemonResult.data[0]
            if (foundPokemon.imageUrl) {
              // 只添加imageUrl字段，不覆盖其他字段
              teamData.pokemons[i].imageUrl = foundPokemon.imageUrl
            }
          }
        }
      }
    }
    
    return {
      success: true,
      data: teamData
    }
  } catch (error) {
    console.error('获取阵容详情失败:', error)
    return {
      success: false,
      message: '获取阵容详情失败'
    }
  }
}