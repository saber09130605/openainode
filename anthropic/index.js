require('dotenv').config()
const Anthropic = require('@anthropic-ai/sdk')
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})
async function create(messages) {
  // console.log({ messages })
  const msg = await anthropic.messages.stream({
    model: 'claude-3-5-sonnet-20240620',
    max_tokens: 1024,
    messages,
  })
  // console.log(msg)
  return msg
}

module.exports = {
  anthropic,
  create,
}
