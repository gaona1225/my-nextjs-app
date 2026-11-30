/** 
 * 运行 node server/sharp.js
 * Sharp 是图片处理库，上传时一次生成三份:原图转 JPEG、400px 缩略 图、20px 小模糊图(渐进加载先显示模糊图，再换清晰图)
 * 版本固定 0.32.6 npm install sharp@0.32.6
 * heic-convert convert the first image in a HEIC, or convert all images in the file
 * npm i heic-convert@2.1.0
 * 
 * TODOList
    1. 拿一张真 HEIC（iPhone 拍的就行，比如之前那张 IMG_1863.HEIC），放进练习文件
    夹。
    2. 写一个小脚本，先判断是不是 HEIC：是就先用 heic-convert 转成 JPEG，再交给
    Sharp；不是就直接交给 Sharp。
    3. 一次生成三份：原图转 JPEG 一份、400px 缩略图一份（最长边 400）、20px 小模糊
    图一份（最长边 20）。三份各写一个文件，别只写一份。
    4. 再试一张普通 JPG，确认不用转也能走同一条路。
*/

const { promisify } = require('util');
const convert = require('heic-convert');
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

async function checkIsHeic(filePath) {
    console.log('path.basename(filePath):', path.basename(filePath));
    const imgSplit = path.basename(filePath).split('.');
    const imgType = imgSplit[imgSplit.length - 1].toLocaleLowerCase();
    return imgType === 'heic' || imgType === 'heif';
}

async function convertHEIC(filePath) {
    const imgName = path.basename(filePath).split('.')[0];
    const inputBuffer = await promisify(fs.readFile)(filePath);
    const outputBuffer = await convert({
        buffer: inputBuffer,
        format: 'JPEG',
        quality: 1
    });
    await promisify(fs.writeFile)(path.join(__dirname, `img/${imgName}.jpg`), outputBuffer);
}

// sharp resize to 20px， 400px small picture
const resizeImg = async (img, maxSize) => {
    const imgName = path.basename(img).split('.')[0];
    return sharp(img)
        .resize(maxSize, maxSize,{
            fit: sharp.fit.inside
        })
        .toFile(path.join(__dirname, `img/${imgName}-${maxSize}.jpg`))
        .then(data => {
        // console.log('resize success:', data);
    })
}

// convert HEIC to jpg
const generateImg = async (inImg) => {
    const inputImg = path.join(__dirname, `img/${inImg}`);
    const imgName = path.basename(inputImg).split('.')[0];
    try {
        const isHeic = await checkIsHeic(inputImg)
        if (isHeic) {
            console.log('need to convert.', inputImg)
            await convertHEIC(inputImg);
            await resizeImg(path.join(__dirname, `img/${imgName}.jpg`), 400);
            await resizeImg(path.join(__dirname, `img/${imgName}.jpg`), 20);
        } else {
            await resizeImg(path.join(__dirname, `img/${inImg}`), 400);
            await resizeImg(path.join(__dirname, `img/${inImg}`), 20);
        }
    } catch(e) {
        console.log('err:', e, inputImg);
    }
}
generateImg('img.HEIC');
generateImg('commonImg.jpg');
generateImg('1.png');

// const imgList = ['g1.HEIC', 'g2.HEIC', 'g3.HEIC', 'g4.HEIC', 'g5.HEIC', 'g6.HEIC', 'g7.HEIC', 'g8.HEIC', 'g9.HEIC', 'g10.HEIC', 'g11.HEIC', 'g0.HEIC'];
// for (let i = 0; i < imgList.length; i++) {
//     const inputImg = path.join(__dirname, `img/${imgList[i]}`);
//     convertHEIC(inputImg);
// }