const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

exports.main = async (event, context) => {
  try {
    const { action, id, data } = event

    switch (action) {
      case 'getAll':
        try {
          const PAGE_SIZE = 100
          let allData = []
          let offset = 0
          let hasMore = true
          
          while (hasMore) {
            const result = await db.collection('eggData')
              .orderBy('number', 'asc')
              .skip(offset)
              .limit(PAGE_SIZE)
              .get()
            
            if (result.data && result.data.length > 0) {
              allData = allData.concat(result.data)
              offset += PAGE_SIZE
              hasMore = result.data.length === PAGE_SIZE
            } else {
              hasMore = false
            }
          }
          
          return {
            success: true,
            message: '获取成功',
            data: allData
          }
        } catch (getErr) {
          if (getErr.errCode === -502005) {
            return {
              success: true,
              message: '集合不存在，请先初始化数据',
              data: []
            }
          }
          throw getErr
        }

      case 'add':
        if (!data.name || !data.number) {
          return {
            success: false,
            message: '名称和编号为必填项'
          }
        }
        const addResult = await db.collection('eggData').add({
          data: {
            ...data,
            createdAt: new Date(),
            updatedAt: new Date()
          }
        })
        return {
          success: true,
          message: '添加成功',
          data: addResult
        }

      case 'update':
        if (!id) {
          return {
            success: false,
            message: 'ID为必填项'
          }
        }
        const updateResult = await db.collection('eggData').doc(id).update({
          data: {
            ...data,
            updatedAt: new Date()
          }
        })
        return {
          success: true,
          message: '更新成功',
          data: updateResult
        }

      case 'delete':
        if (!id) {
          return {
            success: false,
            message: 'ID为必填项'
          }
        }
        const deleteResult = await db.collection('eggData').doc(id).remove()
        return {
          success: true,
          message: '删除成功',
          data: deleteResult
        }

      case 'batchAdd':
        if (!data || !Array.isArray(data) || data.length === 0) {
          return {
            success: false,
            message: '请提供要批量添加的数据数组'
          }
        }
        
        const validData = data.filter(item => item.name && item.number)
        if (validData.length === 0) {
          return {
            success: false,
            message: '没有有效的数据（名称和编号为必填项）'
          }
        }

        const batchResult = await db.collection('eggData').add({
          data: validData.map(item => ({
            ...item,
            sizeMin: parseFloat(item.sizeMin) || 0,
            sizeMax: parseFloat(item.sizeMax) || 0,
            weightMin: parseFloat(item.weightMin) || 0,
            weightMax: parseFloat(item.weightMax) || 0,
            createdAt: new Date(),
            updatedAt: new Date()
          }))
        })

        return {
          success: true,
          message: `批量添加成功，共添加 ${validData.length} 条数据`,
          data: batchResult,
          count: validData.length
        }

      case 'init':
        const initData = [
          { number: 1, name: '旋叶虫', sizeMin: 0.04, sizeMax: 0.06, weightMin: 0.05, weightMax: 0.10, image: '' },
          { number: 2, name: '星尘虫', sizeMin: 0.06, sizeMax: 0.08, weightMin: 0.26, weightMax: 0.33, image: '' },
          { number: 3, name: '刺轮砣', sizeMin: 0.08, sizeMax: 0.13, weightMin: 0.945, weightMax: 1.619, image: '' },
          { number: 4, name: '嗜光嗡嗡', sizeMin: 0.10, sizeMax: 0.13, weightMin: 0.52, weightMax: 1.11, image: '' },
          { number: 5, name: '菇菇丁', sizeMin: 0.11, sizeMax: 0.15, weightMin: 0.35, weightMax: 0.5, image: '' },
          { number: 6, name: '小鹬', sizeMin: 0.11, sizeMax: 0.15, weightMin: 0.49, weightMax: 0.94, image: '' },
          { number: 7, name: '画精灵', sizeMin: 0.12, sizeMax: 0.17, weightMin: 0.348, weightMax: 0.608, image: '' },
          { number: 8, name: '绒绒', sizeMin: 0.12, sizeMax: 0.17, weightMin: 0.38, weightMax: 1.20, image: '' },
          { number: 9, name: '书魔虫', sizeMin: 0.12, sizeMax: 0.17, weightMin: 0.80, weightMax: 1.54, image: '' },
          { number: 10, name: '矮脚爬爬', sizeMin: 0.12, sizeMax: 0.18, weightMin: 1.184, weightMax: 1.68, image: '' },
          { number: 11, name: '雪娃娃', sizeMin: 0.12, sizeMax: 0.17, weightMin: 2.38, weightMax: 3.26, image: '' },
          { number: 12, name: '蒲公英', sizeMin: 0.13, sizeMax: 0.21, weightMin: 0.04, weightMax: 0.12, image: '' },
          { number: 13, name: '逗逗', sizeMin: 0.13, sizeMax: 0.171, weightMin: 0.21, weightMax: 0.32, image: '' },
          { number: 14, name: '毛头小蛛', sizeMin: 0.13, sizeMax: 0.19, weightMin: 0.37, weightMax: 0.60, image: '' },
          { number: 15, name: '豆丁鱼', sizeMin: 0.13, sizeMax: 0.18, weightMin: 0.4, weightMax: 0.599, image: '' },
          { number: 16, name: '毛毛', sizeMin: 0.13, sizeMax: 0.20, weightMin: 1.05, weightMax: 1.82, image: '' },
          { number: 17, name: '号儿鱼', sizeMin: 0.13, sizeMax: 0.17, weightMin: 1.36, weightMax: 2.1, image: '' },
          { number: 18, name: '果冻', sizeMin: 0.13, sizeMax: 0.15, weightMin: 1.499, weightMax: 2.235, image: '' },
          { number: 19, name: '哭哭菇', sizeMin: 0.14, sizeMax: 0.20, weightMin: 0.63, weightMax: 1.28, image: '' },
          { number: 20, name: '春团', sizeMin: 0.14, sizeMax: 0.2, weightMin: 0.696, weightMax: 1.348, image: '' },
          { number: 21, name: '一窝蜂', sizeMin: 0.14, sizeMax: 0.22, weightMin: 1.39, weightMax: 2.38, image: '' },
          { number: 22, name: '小箱怪', sizeMin: 0.14, sizeMax: 0.19, weightMin: 1.56, weightMax: 2.72, image: '' },
          { number: 23, name: '波波螺', sizeMin: 0.14, sizeMax: 0.17, weightMin: 1.698, weightMax: 2.26, image: '' },
          { number: 24, name: '犀角鸟', sizeMin: 0.14, sizeMax: 0.17, weightMin: 3.38, weightMax: 4.56, image: '' },
          { number: 25, name: '螺旋帕帕', sizeMin: 0.15, sizeMax: 0.19, weightMin: 0.73, weightMax: 1.74, image: '' },
          { number: 26, name: '闪电环', sizeMin: 0.15, sizeMax: 0.19, weightMin: 0.83, weightMax: 1.25, image: '' },
          { number: 27, name: '脆筒甜甜', sizeMin: 0.15, sizeMax: 0.17, weightMin: 1.07, weightMax: 1.39, image: '' },
          { number: 28, name: '丢丢', sizeMin: 0.15, sizeMax: 0.21, weightMin: 1.299, weightMax: 2.439, image: '' },
          { number: 29, name: '棋棋', sizeMin: 0.15, sizeMax: 0.20, weightMin: 3.75, weightMax: 5.85, image: '' },
          { number: 30, name: '石石', sizeMin: 0.15, sizeMax: 0.21, weightMin: 21.00, weightMax: 29.99, image: '' },
          { number: 31, name: '小灵面', sizeMin: 0.16, sizeMax: 0.23, weightMin: 0.04, weightMax: 0.06, image: '' },
          { number: 32, name: '雪绒鸟', sizeMin: 0.16, sizeMax: 0.21, weightMin: 0.97, weightMax: 1.81, image: '' },
          { number: 33, name: '优优', sizeMin: 0.16, sizeMax: 0.23, weightMin: 1.02, weightMax: 1.64, image: '' },
          { number: 34, name: '奇丽草', sizeMin: 0.16, sizeMax: 0.23, weightMin: 1.43, weightMax: 2.28, image: '' },
          { number: 35, name: '兽花蕾', sizeMin: 0.16, sizeMax: 0.20, weightMin: 1.45, weightMax: 2.60, image: '' },
          { number: 36, name: '小鼠獭', sizeMin: 0.16, sizeMax: 0.22, weightMin: 2.30, weightMax: 3.02, image: '' },
          { number: 37, name: '格兰种子', sizeMin: 0.17, sizeMax: 0.24, weightMin: 1.226, weightMax: 2.16, image: '' },
          { number: 38, name: '恶魔叮', sizeMin: 0.17, sizeMax: 0.23, weightMin: 1.226, weightMax: 1.64, image: '' },
          { number: 39, name: '可立鸡', sizeMin: 0.17, sizeMax: 0.23, weightMin: 1.62, weightMax: 2.96, image: '' },
          { number: 40, name: '甜田螺', sizeMin: 0.17, sizeMax: 0.24, weightMin: 2.627, weightMax: 3.77, image: '' },
          { number: 41, name: '大耳帽兜', sizeMin: 0.17, sizeMax: 0.2, weightMin: 2.937, weightMax: 4.296, image: '' },
          { number: 42, name: '粉星仔', sizeMin: 0.17, sizeMax: 0.21, weightMin: 3.4, weightMax: 5.12, image: '' },
          { number: 43, name: '风铃鲨', sizeMin: 0.17, sizeMax: 0.24, weightMin: 4.476, weightMax: 6.856, image: '' },
          { number: 44, name: '小电企鹅', sizeMin: 0.18, sizeMax: 0.24, weightMin: 1.33, weightMax: 2.16, image: '' },
          { number: 45, name: '小灵菇', sizeMin: 0.18, sizeMax: 0.25, weightMin: 1.88, weightMax: 2.86, image: '' },
          { number: 46, name: '空空颅', sizeMin: 0.18, sizeMax: 0.25, weightMin: 1.97, weightMax: 3.46, image: '' },
          { number: 47, name: '柴渣虫', sizeMin: 0.18, sizeMax: 0.23, weightMin: 5, weightMax: 7.423, image: '' },
          { number: 48, name: '布是石', sizeMin: 0.18, sizeMax: 0.25, weightMin: 6.486, weightMax: 12.993, image: '' },
          { number: 49, name: '公平鸽', sizeMin: 0.19, sizeMax: 0.25, weightMin: 0.877, weightMax: 1.592, image: '' },
          { number: 50, name: '伊贝儿', sizeMin: 0.19, sizeMax: 0.26, weightMin: 1.15, weightMax: 1.68, image: '' },
          { number: 51, name: '奔波鼠', sizeMin: 0.19, sizeMax: 0.25, weightMin: 1.302, weightMax: 2.557, image: '' },
          { number: 52, name: '乌达', sizeMin: 0.19, sizeMax: 0.24, weightMin: 1.59, weightMax: 2.44, image: '' },
          { number: 53, name: '机械方方', sizeMin: 0.19, sizeMax: 0.23, weightMin: 3.04, weightMax: 3.88, image: '' },
          { number: 54, name: '多多', sizeMin: 0.19, sizeMax: 0.27, weightMin: 5.111, weightMax: 7.437, image: '' },
          { number: 55, name: '仪使者', sizeMin: 0.19, sizeMax: 0.24, weightMin: 6.85, weightMax: 13.91, image: '' },
          { number: 56, name: '权杖-Ⅱ', sizeMin: 0.19, sizeMax: 0.24, weightMin: 9.94, weightMax: 14.28, image: '' },
          { number: 57, name: '圆眼蜘蛛', sizeMin: 0.2, sizeMax: 0.28, weightMin: 0.39, weightMax: 2.00, image: '' },
          { number: 58, name: '地鼠', sizeMin: 0.2, sizeMax: 0.27, weightMin: 0.624, weightMax: 0.96, image: '' },
          { number: 59, name: '小草虫', sizeMin: 0.2, sizeMax: 0.28, weightMin: 0.73, weightMax: 1.36, image: '' },
          { number: 60, name: '绿耳松鼠', sizeMin: 0.20, sizeMax: 0.29, weightMin: 1.23, weightMax: 2.40, image: '' },
          { number: 61, name: '乖乖鹄', sizeMin: 0.2, sizeMax: 0.28, weightMin: 1.459, weightMax: 2.2, image: '' },
          { number: 62, name: '蹦蹦种子', sizeMin: 0.2, sizeMax: 0.28, weightMin: 1.46, weightMax: 2.238, image: '' },
          { number: 63, name: '斑斑', sizeMin: 0.2, sizeMax: 0.25, weightMin: 1.66, weightMax: 2.468, image: '' },
          { number: 64, name: '小甲虫', sizeMin: 0.20, sizeMax: 0.28, weightMin: 2.28, weightMax: 3.36, image: '' },
          { number: 65, name: '治愈兔', sizeMin: 0.20, sizeMax: 0.34, weightMin: 4.20, weightMax: 5.76, image: '' },
          { number: 66, name: '梦游', sizeMin: 0.21, sizeMax: 0.25, weightMin: 0.30, weightMax: 0.42, image: '' },
          { number: 67, name: '绿翼鸟', sizeMin: 0.21, sizeMax: 0.26, weightMin: 1.26, weightMax: 1.92, image: '' },
          { number: 68, name: '小夜', sizeMin: 0.21, sizeMax: 0.3, weightMin: 1.50, weightMax: 3.03, image: '' },
          { number: 69, name: '草头鸭', sizeMin: 0.21, sizeMax: 0.3, weightMin: 1.716, weightMax: 2.688, image: '' },
          { number: 70, name: '拉特', sizeMin: 0.21, sizeMax: 0.25, weightMin: 2.61, weightMax: 3.44, image: '' },
          { number: 71, name: '双灯鱼', sizeMin: 0.21, sizeMax: 0.30, weightMin: 5.24, weightMax: 7.12, image: '' },
          { number: 72, name: '石肤蜥', sizeMin: 0.21, sizeMax: 0.29, weightMin: 7.37, weightMax: 13.60, image: '' },
          { number: 73, name: '翡翠水母', sizeMin: 0.21, sizeMax: 0.29, weightMin: 11.036, weightMax: 14.711, image: '' },
          { number: 74, name: '粉粉星', sizeMin: 0.22, sizeMax: 0.32, weightMin: 0.739, weightMax: 1.191, image: '' },
          { number: 75, name: '呼呼猪', sizeMin: 0.22, sizeMax: 0.31, weightMin: 2.38, weightMax: 3.56, image: '' },
          { number: 76, name: '小黑猫', sizeMin: 0.23, sizeMax: 0.27, weightMin: 1.05, weightMax: 1.79, image: '' },
          { number: 77, name: '矿晶虫', sizeMin: 0.23, sizeMax: 0.32, weightMin: 2.02, weightMax: 2.52, image: '' },
          { number: 78, name: '海盗虫', sizeMin: 0.23, sizeMax: 0.29, weightMin: 2.591, weightMax: 3.438, image: '' },
          { number: 79, name: '板板壳', sizeMin: 0.23, sizeMax: 0.32, weightMin: 2.627, weightMax: 4.198, image: '' },
          { number: 80, name: '吸泥鸥', sizeMin: 0.23, sizeMax: 0.29, weightMin: 3.26, weightMax: 5.00, image: '' },
          { number: 81, name: '厉毒小萝', sizeMin: 0.23, sizeMax: 0.27, weightMin: 3.59, weightMax: 5.93, image: '' },
          { number: 82, name: '呆小路', sizeMin: 0.24, sizeMax: 0.34, weightMin: 1.57, weightMax: 2.35, image: '' },
          { number: 83, name: '灵狐', sizeMin: 0.24, sizeMax: 0.33, weightMin: 2.59, weightMax: 3.56, image: '' },
          { number: 84, name: '锥尾羊', sizeMin: 0.24, sizeMax: 0.34, weightMin: 4.66, weightMax: 6.63, image: '' },
          { number: 85, name: '贝瑟', sizeMin: 0.24, sizeMax: 0.34, weightMin: 8.575, weightMax: 13.711, image: '' },
          { number: 86, name: '阿米亚特', sizeMin: 0.24, sizeMax: 0.33, weightMin: 13.494, weightMax: 19.887, image: '' },
          { number: 87, name: '花怨鳗', sizeMin: 0.25, sizeMax: 0.28, weightMin: 0.99, weightMax: 1.609, image: '' },
          { number: 88, name: '布鲁斯', sizeMin: 0.25, sizeMax: 0.28, weightMin: 1.122, weightMax: 1.541, image: '' },
          { number: 89, name: '电咩咩', sizeMin: 0.25, sizeMax: 0.34, weightMin: 2.512, weightMax: 3.637, image: '' },
          { number: 90, name: '小怂猫', sizeMin: 0.25, sizeMax: 0.35, weightMin: 6.86, weightMax: 9.00, image: '' },
          { number: 91, name: '小帕尔', sizeMin: 0.26, sizeMax: 0.38, weightMin: 3.18, weightMax: 5.36, image: '' },
          { number: 92, name: '小翼龙', sizeMin: 0.26, sizeMax: 0.35, weightMin: 8.79, weightMax: 13.96, image: '' },
          { number: 93, name: '菊花梨', sizeMin: 0.27, sizeMax: 0.37, weightMin: 1.47, weightMax: 2.32, image: '' },
          { number: 94, name: '护主犬', sizeMin: 0.27, sizeMax: 0.38, weightMin: 4.693, weightMax: 6.996, image: '' },
          { number: 95, name: '火尾瓦特', sizeMin: 0.27, sizeMax: 0.38, weightMin: 6.477, weightMax: 8.471, image: '' },
          { number: 96, name: '幽影树', sizeMin: 0.27, sizeMax: 0.38, weightMin: 10.33, weightMax: 14.98, image: '' },
          { number: 97, name: '缇塔', sizeMin: 0.27, sizeMax: 0.31, weightMin: 13.38, weightMax: 18.07, image: '' },
          { number: 98, name: '海豹战士', sizeMin: 0.27, sizeMax: 0.38, weightMin: 24.331, weightMax: 35.021, image: '' },
          { number: 99, name: '鸭吉吉', sizeMin: 0.28, sizeMax: 0.41, weightMin: 5.03, weightMax: 7.25, image: '' },
          { number: 100, name: '嘟嘟煲', sizeMin: 0.28, sizeMax: 0.33, weightMin: 16.99, weightMax: 22.381, image: '' },
          { number: 101, name: '绿草精灵', sizeMin: 0.29, sizeMax: 0.42, weightMin: 3.26, weightMax: 4.12, image: '' },
          { number: 102, name: '小狮鹫', sizeMin: 0.30, sizeMax: 0.42, weightMin: 4.04, weightMax: 7.00, image: '' },
          { number: 103, name: '电动长颈鹿', sizeMin: 0.3, sizeMax: 0.42, weightMin: 10.43, weightMax: 14.726, image: '' },
          { number: 104, name: '多西', sizeMin: 0.31, sizeMax: 0.35, weightMin: 2.101, weightMax: 2.468, image: '' },
          { number: 105, name: '胆小鳗鱼', sizeMin: 0.31, sizeMax: 0.44, weightMin: 6.125, weightMax: 10.737, image: '' },
          { number: 106, name: '白发懒人', sizeMin: 0.31, sizeMax: 0.43, weightMin: 6.83, weightMax: 9.388, image: '' },
          { number: 107, name: '伊雷龙', sizeMin: 0.31, sizeMax: 0.39, weightMin: 9.39, weightMax: 13.61, image: '' },
          { number: 108, name: '海枝枝', sizeMin: 0.32, sizeMax: 0.35, weightMin: 1.23, weightMax: 2.741, image: '' },
          { number: 109, name: '忽幽狸', sizeMin: 0.32, sizeMax: 0.46, weightMin: 2.965, weightMax: 4.445, image: '' },
          { number: 110, name: '可爱猿', sizeMin: 0.32, sizeMax: 0.55, weightMin: 8.44, weightMax: 12.00, image: '' },
          { number: 111, name: '小星光', sizeMin: 0.33, sizeMax: 0.46, weightMin: 9.62, weightMax: 14.47, image: '' },
          { number: 112, name: '大头骨龙', sizeMin: 0.36, sizeMax: 0.43, weightMin: 6.538, weightMax: 13.391, image: '' },
          { number: 113, name: '雪豆丁', sizeMin: 0.37, sizeMax: 0.51, weightMin: 3.33, weightMax: 5.00, image: '' },
          { number: 114, name: '古钟蛇', sizeMin: 0.4, sizeMax: 0.46, weightMin: 2.413, weightMax: 3.12, image: '' },
          { number: 115, name: '火红尾', sizeMin: 0.4, sizeMax: 0.61, weightMin: 8.016, weightMax: 15.881, image: '' },
          { number: 116, name: '里拉鳐', sizeMin: 0.40, sizeMax: 0.46, weightMin: 13.53, weightMax: 19.90, image: '' },
          { number: 117, name: '圣剑侍从', sizeMin: 0.40, sizeMax: 0.49, weightMin: 40.00, weightMax: 69.35, image: '' },
          { number: 118, name: '记忆石', sizeMin: 0.41, sizeMax: 0.58, weightMin: 31.60, weightMax: 44.79, image: '' },
          { number: 119, name: '小独角兽', sizeMin: 0.42, sizeMax: 0.59, weightMin: 14.52, weightMax: 22.23, image: '' },
          { number: 120, name: '锤头鹳', sizeMin: 0.46, sizeMax: 0.65, weightMin: 17.963, weightMax: 26.32, image: '' },
          { number: 121, name: '月牙雪熊', sizeMin: 0.52, sizeMax: 0.60, weightMin: 26.30, weightMax: 36.50, image: '' },
          { number: 122, name: '恶魔狼', sizeMin: 0.52, sizeMax: 0.73, weightMin: 25.9, weightMax: 37.086, image: '' },
          { number: 123, name: '噼啪鸟', sizeMin: 0.87, sizeMax: 0.88, weightMin: 39.76, weightMax: 43.94, image: '' }
        ]

        await db.collection('eggData').where({}).remove()
        const initResult = await db.collection('eggData').add({
          data: initData.map(item => ({
            ...item,
            createdAt: new Date(),
            updatedAt: new Date()
          }))
        })
        return {
          success: true,
          message: '初始化成功',
          data: initResult
        }

      default:
        return {
          success: false,
          message: '无效的操作'
        }
    }
  } catch (error) {
    console.error('manageEggData error:', error)
    return {
      success: false,
      message: '操作失败: ' + error.message
    }
  }
}