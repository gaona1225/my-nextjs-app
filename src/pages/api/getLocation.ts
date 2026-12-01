/**
 * 地点识别(5 张代表图，问“这是哪里”，返回地点名和 0–100 的整数置信度)
 * npm install @google/genai@2.32.0
 * 访问地址：http://localhost:3000/api/getLocation
 */

import {getAI, AIModel} from '../../lib/gemini';

export default async function getLocation(req, res) {
    try {
        let setId = null;
        const countTime = new Promise((resolve, reject) => {
            setId = setTimeout(() => {
                resolve('timeOut');
            }, 60000);
        })

        const getAIResp = async () => {
            const imgs = ['g1', 'g2', 'g3', 'g4', 'g5'];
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
                    text: 'Where were these pictures taken? These 5 photos are from the same trip. Reply in JSON format like {"location": "place name", "confidence": 85}, where confidence is an integer from 0 to 100.'
                  },
                  ...myfiles.map(item => ({
                    type: 'image', uri: item.uri, mime_type: item.mimeType
                  }))]
            })
            console.log('getLocationInfo:', interaction.output_text);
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
        console.log('getLocationInfo error:', e);
        res.status(500).json({error: `getLocationInfo error:${e}`});
    }
}