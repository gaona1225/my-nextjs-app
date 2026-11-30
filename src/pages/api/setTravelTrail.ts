/**
 * 游记生成(地点、时间、精选照片和简短描述一起发，按“标题 + 每景点一段 + 衔接”结构生成)
 * npm install @google/genai@2.32.0
 * 访问地址：http://localhost:3000/api/setTravelTrail
 */

import {getAI, AIModel} from '../../lib/gemini';

export default async function setTravelTrail(req, res) {
    try {
        let setId = null;
        const countTime = new Promise((resolve, reject) => {
            setId = setTimeout(() => {
                resolve('timeOut');
            }, 60000);
        })

        const getAIResp = async () => {
            const interaction = await getAI().interactions.create({
                model: AIModel,
                automatic_continuation: false,
                input: '请根据以下信息写一篇游记：地点：[黄石]；时间：[202308]；精选照片与简短描述：[照片1描述；照片2描述；……]。结构：一个标题，每景点一段，段与段之间加衔接。用中文写。'
            })
            console.log('setTravelTrail:', interaction.output_text);
            // const interaction = await getAI().models.generateContent({
            //     model: AIModel,
            //     contents: '黄石'
            // })
            // console.log('setTravelTrail:', interaction.text);
            return interaction;
        }

        await Promise.race([countTime, getAIResp()]).then(result => {
            if(result === 'timeOut') {
                res.status(500).json({error: 'timeout'});
            } else {
                res.status(200).json({content: result.output_text})
                // res.status(200).json({content: result.text})
                setId && clearTimeout(setId);
            }
        })
    } catch(e) {
        console.log('setTravelTrail error:', e);
        res.status(500).json({error: `setTravelTrail error:${e}`});
    }
}