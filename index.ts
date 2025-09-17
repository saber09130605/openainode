//基础配置
// const express = require('express')
import express from 'express'
import path from 'path'
import CheckTextRouter from './src/router/CheckText'
import dotenv from 'dotenv'
dotenv.config()
const app = express()
const port = 8081
// const path = require('path')
// const multer = require('multer')

const bodyParser = require('body-parser')
app.use(bodyParser.json({ limit: '20mb' }))
// 配置解析 application/x-www-form-urlencoded 格式的中间件
app.use(express.urlencoded({ extended: false, limit: '20mb' }))

// // 设置multer存储配置
// const storage = multer.diskStorage({
//   destination: function (req, file, cb) {
//     cb(null, './public/upload/temp/') // 确保这个目录已经存在
//   },
//   filename: function (req, file, cb) {
//     const originalName = file.originalname
//     const utf8Filename = Buffer.from(originalName, 'binary').toString('utf-8')
//     cb(null, utf8Filename) // 使用 UTF-8 文件名保存文件
//   },
// })
// // 设置文件过滤，只允许特定类型的文件
// const fileFilter = (req, file, cb) => {
//   // 允许的文件扩展名
//   const allowedTypes = [
//     '.c',
//     '.cs',
//     '.cpp',
//     '.doc',
//     '.docx',
//     '.html',
//     '.java',
//     '.json',
//     '.md',
//     '.pdf',
//     '.php',
//     '.pptx',
//     '.py',
//     '.rb',
//     '.tex',
//     '.txt',
//     '.css',
//     '.js',
//     '.sh',
//     '.ts',
//   ]
//   if (allowedTypes.includes(path.extname(file.originalname).toLowerCase())) {
//     cb(null, true)
//   } else {
//     cb(new Error('Invalid file type'), false)
//   }
// }
// const upload = multer({ storage: storage, fileFilter: fileFilter })
// //所有接口都允许有上传功能
// app.use(upload.any())

//json解析
app.use(express.json())
//静态文件访问
app.use(express.static(path.join(__dirname, 'public')))

//总的中间件
app.use(function (req, res, next) {
  const allowedOrigin = req.get('origin') // 获取请求的源

  if (allowedOrigin) {
    try {
      const originHostname = new URL(allowedOrigin).hostname
      const serverHostname = req.hostname

      // 检查请求的源域名是否与服务器域名相同
      if (originHostname === serverHostname) {
        res.header('Access-Control-Allow-Origin', allowedOrigin)
        //跨域允许的请求方式
        res.header(
          'Access-Control-Allow-Methods',
          'DELETE,PUT,POST,GET,OPTIONS'
        )
        res.header('Access-Control-Allow-Headers', '*')
      }
    } catch (error) {
      // 如果URL解析失败，可以选择记录错误或者忽略
      console.error('Error parsing Origin header:', error)
    }
  }

  if (req.method == 'OPTIONS') {
    res.sendStatus(200) // 让options尝试请求快速结束
  } else {
    next()
  }
  // //设置允许跨域的域名，*代表允许任意域名跨域
  // res.header('Access-Control-Allow-Origin', '*')
  // //允许的header类型
  // res.header('Access-Control-Allow-Headers', '*')
  // //跨域允许的请求方式
  // res.header('Access-Control-Allow-Methods', 'DELETE,PUT,POST,GET,OPTIONS')
})

//路由管理器
// app.get -------- 查询
// app.post ----------- 新增
// app.put ------------------ 改
// app.delete ------------ 删除
app.use('/', CheckTextRouter)
// req.baseUrl ---- 基础路径
// req.body ---- body里面的内容
// req.hostname ---- 域名
// req.ip ---- 访问IP
// req.method ---- 请求方法get/post/put/delete
// req.originalUrl ---- 原始路径
// req.params ---- 获取属性 req.params.name
// req.path ---- 获取路径
// req.protocol ---- 请求协议
// req.query ---- 获取query属性
// req.route ---- 获取route信息

// res.redirect --- 重定向

//监听打开
app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})
