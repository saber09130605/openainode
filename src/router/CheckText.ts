import express from 'express'
import { checkProhibitedWords } from '../utils/checkProhibitedWords'
import { checkSearchAiTime } from '../utils/checkSearchAiTime'
const router = express.Router()

router.post('/checkText', async (req, res) => {
  const { zoomModel } = req.body
  console.log(zoomModel)
  if (zoomModel && zoomModel !== 'none') {
    const searchAiTimeResult = await checkSearchAiTime(req)
    console.log(searchAiTimeResult)
    if (searchAiTimeResult.data) {
      res.send(searchAiTimeResult)
      return
    }
  }
  const resBitWords = await checkProhibitedWords(req)
  res.send(resBitWords)
})

export default router
