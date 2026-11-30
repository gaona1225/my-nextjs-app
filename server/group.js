/**
 * 用 Sharp 把每张照片缩到 32×32 灰度，取像素拼成 32×32 的灰度矩阵，调参考代码里算 pHash 的纯函数算出每张照片的 hash（
 * 两两比 Hamming 距离（两串不一样的位数），距离小于等于 5 判重复，分组看结果
 */

const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const {computePHashFromGrayscale, groupDuplicates} = require('./phash.js');

const imgList = ['g1.jpg', 'g2.jpg', 'g3.jpg', 'g4.jpg', 'g5.jpg', 'g6.jpg', 'g7.jpg', 'g8.jpg', 'g9.jpg', 'g10.jpg', 'g11.jpg', 'g0.jpg', 'g12.jpg'];
const imgHashList = [];

const getGrayImg = async (img, maxSize) => {
    const inputImg = path.join(__dirname, `img/group/${img}`);
    const grayRaw = await sharp(inputImg)
        .resize(maxSize, maxSize,{
            fit: 'fill'
        })
        .grayscale()
        .raw()
        .toBuffer();
    const gray32 = [];
    for (let rowIndex = 0; rowIndex < 32; rowIndex = rowIndex + 1) {
        const rowValues = [];
        for (let columnIndex = 0; columnIndex < 32; columnIndex = columnIndex + 1) {
            rowValues.push(grayRaw[rowIndex * 32 + columnIndex]);
        }
        gray32.push(rowValues);
    }
    return gray32;
}

const getHash = async (img) => {
    // 生成每个灰度像素图矩阵的hash
    return await computePHashFromGrayscale(img);
}

const getGroup = async () => {
    for (let i = 0; i < imgList.length; i++) {
        try {
            const grayImg = await getGrayImg(imgList[i], 32);
            const hashText = await getHash(grayImg);
            imgHashList.push({
                id: imgList[i],
                hash: hashText
            });
        } catch(e) {
            console.log('error:', e, imgList[i]);
        }
    }
    const group = await groupDuplicates(imgHashList);
    console.log('group:', group);
    return group;
}

getGroup();
