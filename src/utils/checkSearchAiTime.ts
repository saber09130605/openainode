import fs from 'fs'
import express from 'express'
import path from 'path'

const filePath = path.resolve('public', 'searchAiLog', 'searchAiTime.json')
//  path.resolve('public', 'log', fileName)
export function checkSearchAiTime(req: express.Request) {
  const { username } = req.body
  const currentDate = new Date().toISOString().split('T')[0]

  // 读取 JSON 文件内容
  let data: { [key: string]: { [date: string]: number } } = {}
  if (fs.existsSync(filePath)) {
    const fileContent = fs.readFileSync(filePath, 'utf-8')
    data = JSON.parse(fileContent)
  }

  // 初始化用户数据
  if (!data[username]) {
    data[username] = {}
  }

  // 初始化当天数据
  if (!data[username][currentDate]) {
    data[username][currentDate] = 0
  }
  // 检查访问次数
  if (data[username][currentDate] >= 20) {
    return {
      data: true,
      message: '今日联网搜索次数已达上限，请明天再试',
    }
  } else {
    data[username][currentDate] += 1
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8')
    return {
      data: false,
      message: '可以搜索',
    }
  }
}
