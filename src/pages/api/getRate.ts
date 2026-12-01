/**
 * 审美打分(一批 10 张，按取景、饱和度、采光、构 图打分)。
 * npm install @google/genai@2.32.0
 * 访问地址：http://localhost:3000/api/getRate
 */

import {getAI, AIModel} from '../../lib/gemini';

export default async function getRate(req, res) {
    try {
        let setId = null;
        const countTime = new Promise((resolve, reject) => {
            setId = setTimeout(() => {
                resolve('timeOut');
            }, 60000);
        })

        const getAIResp = async () => {
            const imgs = ['g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'g7', 'g8', 'g9', 'g10'];
            const myfiles = await Promise.all(imgs.map(item => 
                getAI().files.upload({
                    file: `./server/img/group/${item}.jpg`,
                    config: {mimeType: 'image/jpeg'}
                })
            ))
            const interaction = await getAI().interactions.create({
                model: AIModel,
                input: [{
                    type: 'text',
                    text: 'Analyze each of these 10 photos from a photography perspective. For each photo, score framing, saturation, lighting, and composition, each 0-100, plus an overall score 0-100. Reply in JSON format like [{"photo": 1, "framing": 80, "saturation": 75, "lighting": 85, "composition": 80, "overall": 80}], one object per photo, in the same order as the photos.'
                  },
                  ...myfiles.map(item => ({
                    type: 'image', uri: item.uri, mime_type: item.mimeType
                  }))]
            })
            console.log('getRate:', interaction.output_text);
            return interaction;
        }

        await Promise.race([countTime, getAIResp()]).then(result => {
            if(result === 'timeOut') {
                res.status(500).json({error: 'timeout'});
            } else {
                res.status(200).json({content: result.output_text})
                setId && clearTimeout(setId);
            }
        })
    } catch(e) {
        console.log('getRate error:', e);
        res.status(500).json({error: `getRate error:${e}`});
    }
}