import { Etcd3 } from 'etcd3'
import express from 'express'
import fs from 'fs'
import path from 'path'
import * as dotenv from 'dotenv'

dotenv.config()

const client = new Etcd3({
  hosts: process.env.ETCD3_HOSTS || '8.219.212.179:2379',
  auth: {
    username: process.env.ETCD3_USERNAME || 'root',
    password: process.env.ETCD3_PASSWORD || 't-)($MB4k2edDzM(eA&amp;',
  },
})

export async function checkProhibitedWords(req: express.Request) {
  async function getValue(key: string): Promise<string[]> {
    const value = await client.get(key)
    return value ? value.split('|') : []
  }

  let sensitiveWordsList: string[] = await getValue('gptSensitiveWords')
  const { text, username, time } = req.body

  const errorTextArray: string[] = sensitiveWordsList.filter((substring) => {
    const regex = new RegExp(`(?<!\\w)${substring}(?!\\w)`, 'i')
    return regex.test(text)
  })
  let message = '合法语句'
  if (errorTextArray.length) {
    saveLog({ username, time, text, errorTextArray }, 'SensitiveWords')
    message = `你输入的内容有违禁词(${errorTextArray.join(',')})，请修改！`
  }
  return {
    data: errorTextArray.length > 0,
    message,
  }
}

function saveLog(data: any, type = 'log') {
  const currentDate = new Date().toISOString().split('T')[0]
  const fileName = `${type}-${currentDate}.log`
  const logFilePath = path.resolve(process.cwd(), 'public', 'log', fileName)
  console.log({ logFilePath })

  const logDirectoryPath = path.dirname(logFilePath)
  if (!fs.existsSync(logDirectoryPath)) {
    fs.mkdirSync(logDirectoryPath, { recursive: true })
  }

  const dataString = JSON.stringify(data) + '\n'
  fs.appendFile(logFilePath, dataString, (err: any) => {
    if (err) {
      console.error('Failed to write data to file:', err)
    }
  })
}
