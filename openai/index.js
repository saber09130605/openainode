require('dotenv').config()
const { OpenAI } = require('openai')
const openaiApiKey = process.env.OPENAI_API_KEY
const fs = require('fs')
const crypto = require('crypto')
const path = require('path')

// 配置 OpenAI 客户端
// const configuration = new Configuration({
//   apiKey: openaiApiKey,
// });
// const openai = new OpenAIApi(configuration);
// const testPath = "/home/openainode/public/upload/temp/file-1715306574868-304959873.docx"

const openai = new OpenAI({
  apiKey: openaiApiKey,
})
let assistant = {
  id: 'asst_VSHr40nzae5K4106v2KyqnAH',
}
let vectorStore = {
  id: 'vs_h8smTBvWoZkx0G6AI5Zou1nB',
}
let thread = {
  id: 'thread_bPvyy81wVPqzG223WxMTl8a9',
}

async function createFile(path) {
  let pPath = path.join(__dirname, '../', path)
  // console.log(pPath)
  const aapl10k = await openai.files.create({
    file: fs.createReadStream(pPath),
    purpose: 'assistants',
  })
  const batch = await openai.beta.vectorStores.files.create(vectorStore.id, {
    file_id: aapl10k.id,
  })
  await openai.beta.assistants.update(assistant.id, {
    tool_resources: { file_search: { vector_store_ids: [vectorStore.id] } },
  })
  return aapl10k.id
}

const roleList = ['user', 'assistant']
async function uploadAndPoll(bodyData, callback, end) {
  let threadMessages = bodyData.messages.filter((item) => {
    if (roleList.includes(item.role)) {
      return item
    }
  })
  if (threadMessages.length > 32) {
    threadMessages = threadMessages.slice(-32)
  }
  console.log({ threadMessages })
  await openai.beta.threads.update(thread.id, {
    tool_resources: {
      file_search: {
        vector_store_ids: [vectorStore.id],
      },
    },
  })
  const message = await openai.beta.threads.messages.create(
    thread.id,
    threadMessages.at(-1)
  )
  const run = openai.beta.threads.runs
    .stream(thread.id, {
      assistant_id: assistant.id,
    })
    .on('textCreated', () => console.log('assistant >'))
    .on('toolCallCreated', (event) => console.log('assistant ' + event.type))
    .on('messageDone', async (event) => {
      if (event.content[0].type === 'text') {
        const { text } = event.content[0]
        const { annotations } = text
        const citations = []

        let index = 0
        for (let annotation of annotations) {
          text.value = text.value.replace(annotation.text, '[' + index + ']')
          const { file_citation } = annotation
          if (file_citation) {
            const citedFile = await openai.files.retrieve(file_citation.file_id)
            citations.push('[' + index + ']' + citedFile.filename)
          }
          index++
        }
        callback(event, text.value)
        // callback(event,citations.join("\n"))
        console.log(text.value)
        console.log(23333333333)
        console.log(citations.join('\n'))
      }
    })
    .on('end', () => {
      console.log('end')
      end()
    })
}

module.exports = {
  uploadAndPoll,
  createFile,
}
