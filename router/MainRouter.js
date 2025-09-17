const express = require('express')
const fs = require('fs')
const crypto = require('crypto')
const myOpenai = require('../openai/index')
const path = require('path')
const anthropic = require('../anthropic/index')

let router = express.Router()

// console.log(fileStreams[0])
// 上传文件
router.post('/upload', async (req, res) => {
  if (!req.files[0]) {
    return res.status(400).send({
      code: 400,
      msg: '上传文件不能为空',
    })
  }
  // await myOpenai.createFile(req.files[0].path)
  const fileInfo = {
    id: await myOpenai.createFile(req.files[0].path),
    path: req.files[0].path,
    name: req.files[0].filename,
  }
  return res.status(200).send({
    code: 200,
    msg: 'success',
    data: fileInfo,
  })
})

router.post('/anthropic', async (req, res) => {
  let id = crypto.randomUUID()
  let pMessage = ''
  res.writeHead(200, {
    'Content-Type': 'text/event-stream', // 设置内容类型为 SSE 支持的类型
    'Cache-Control': 'no-cache', // 确保不会缓存事件
    Connection: 'keep-alive', // 保持连接活跃
  })
  const created_at = new Date()
  let messages = req.body.messages
    .filter((message) => message.content && message.content.trim() !== '')
    .map((message) => {
      if (message.role === 'system') {
        return { ...message, role: 'user' }
      }
      return message
    })
  console.log({ messages })
  const end = () => {
    res.write(`data: [DONE]`)
    res.end()
  }
  anthropic.anthropic.messages
    .stream({
      messages: messages,
      model: 'claude-3-5-sonnet-20240620',
      max_tokens: 1024,
    })
    .on('streamEvent', (event) => {
      if (event.type == 'content_block_delta') {
        let data = {
          id: `${id}`,
          object: 'anthropic',
          created: created_at,
          model: 'claude-3-5-sonnet-20240620',
          choices: [
            {
              delta: {
                content: event.delta.text,
              },
            },
          ],
        }
        pMessage = pMessage + event.delta.text
        res.write(`data: ${JSON.stringify(data)}\n\n`)
      } else if (event.type == 'message_stop') {
        end()
        return
      }
    })

  req.on('close', () => {
    console.log('close')
  })
})

router.post('/completions', async (req, res) => {
  // console.log({openaiApiKey})
  //req.body
  res.writeHead(200, {
    'Content-Type': 'text/event-stream', // 设置内容类型为 SSE 支持的类型
    'Cache-Control': 'no-cache', // 确保不会缓存事件
    Connection: 'keep-alive', // 保持连接活跃
  })
  let id = crypto.randomUUID()
  let isEnd = false
  let pMessage = ''

  let charInterval
  const sendMsg = (event, message) => {
    pMessage = pMessage + message
    if (!event.object) {
      res.writeHead(200, {
        'Content-Type': 'application/json', // 设置内容类型为 JSON
        'Cache-Control': 'no-store', // 确保响应不被缓存
      })
      res.end({
        code: 400,
        msg: pMessage,
      })
      return
    }
    let index = 0
    // 定义发送单个字符的函数
    const sendNextChar = () => {
      if (index < pMessage.length) {
        let data = {
          id: `${event.object}-${id}`,
          object: event.object,
          created: event.created_at,
          model: '文件检索助手',
          choices: [
            {
              delta: {
                content: pMessage.charAt(index),
              },
            },
          ],
        }
        res.write(`data: ${JSON.stringify(data)}\n\n`)
        index++
      } else {
        // 字符串发送完毕，关闭连接

        if (isEnd) {
          console.log('res_end')
          clearInterval(charInterval)
          res.end()
        }
        return
      }
    }

    // 设置定时器，每秒发送一个字符
    if (!charInterval) {
      charInterval = setInterval(sendNextChar, 10)
    }
    req.on('close', () => {
      clearInterval(charInterval)
    })
  }
  const end = () => {
    isEnd = true
  }
  myOpenai.uploadAndPoll(req.body, sendMsg, end)
})

router.post('/checkText', async (req, res) => {
  const { Etcd3 } = require('etcd3')
  const client = new Etcd3({
    hosts: '8.219.212.179:2379',
    auth: {
      username: 'root',
      password: 't-)($MB4k2edDzM(eA&amp;',
    },
  })

  // console.log(client)

  async function getValue(key) {
    const value = await client.get(key)
    return value.split('|')
  }

  let sensitiveWordsList = await getValue('gptSensitiveWords')
  // console.log(sensitiveWordsList)
  const { text, username, time } = req.body

  const errorTextArray = sensitiveWordsList.filter((substring) => {
    const regex = new RegExp(`(?<!\\w)${substring}(?!\\w)`, 'i')
    return regex.test(text)
  })
  let message = '合法语句'
  if (errorTextArray.length) {
    saveLog({ username, time, text, errorTextArray }, 'SensitiveWords')
    message = '非法语句'
  }
  client.close()
  // 响应客户端
  res.send({
    message: message,
    data: errorTextArray.length > 0,
  })
})
function saveLog(data, type = 'log') {
  // 根据查询参数生成文件名，如果没有类型参数，则默认为'log'
  // 获取当前日期并格式化为YYYY-MM-DD格式
  const currentDate = new Date().toISOString().split('T')[0]

  const fileName = `${type}-${currentDate}.log`

  // 构建日志文件的绝对路径，假设public目录位于项目根目录下
  // 使用path.resolve从项目根目录开始构建路径
  const logFilePath = path.resolve('public', 'log', fileName)
  console.log({ __dirname, logFilePath })

  // 确保log目录存在
  const logDirectoryPath = path.dirname(logFilePath)
  // console.log({ logDirectoryPath })
  if (!fs.existsSync(logDirectoryPath)) {
    fs.mkdirSync(logDirectoryPath, { recursive: true })
  }

  // 将数据转换为字符串格式，准备写入文件
  const dataString = JSON.stringify(data) + '\n' // 每条记录占一行

  // 异步追加数据到文件
  fs.appendFile(logFilePath, dataString, (err) => {
    if (err) {
      console.error('Failed to write data to file:', err)
    }
  })
}
router.get('/tracking.gif', (req, res) => {
  // 解析查询字符串中的数据
  console.log('Data collected:', req.query)
  saveLog(req.query, req.query.type)
  // 设置内容类型为image/gif
  res.type('gif')
  // 从public/tracking目录发送GIF图片内容
  const gifPath = path.resolve('public', 'tracking', 'tracking.gif')
  fs.readFile(gifPath, (err, trackingGif) => {
    if (err) {
      // 如果读取文件失败，发送404或其他错误响应
      console.error('Failed to read gif file:', err)
      return res.status(404).send('GIF not found')
    }
    res.send(trackingGif)
  })
})

module.exports = router
