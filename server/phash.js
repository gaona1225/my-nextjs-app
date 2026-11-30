// perceptual hash（pHash）去重，技术设计第 16 节。
// 算法：每张照片算一个 64 位 hash，存进 Photo.hash；
// 新照片的 hash 跟同一行程里已有的比，汉明距离 ≤ 5 就算重复（角度、采光不同也算重复）。
// 去重只影响选片，不影响存储：重复的也各存一份，全存着。
// 本文件是纯函数，不依赖 Sharp：算 hash 用的 32x32 灰度矩阵由调用方
// （上传处理里用 Sharp 缩图后取像素）传进来，这里只做 DCT 与二值化。

// 去重阈值：64 位 hash 里差 5 位以内算重复（技术设计第 16 节定的中间值，
// 跑完约 100 张测试照片看效果再调）。
const PHASH_DUPLICATE_THRESHOLD = 5;

// 算两个 64 位十六进制 hash 的汉明距离：逐位比，不同的位有多少个。
// hash 是 16 个十六进制字符（64 位）；长度不一致或含非法字符时按能比的部分算，
// 调用方应保证传入的都是 computePHashFromGrayscale 产出的标准 hash。
function hammingDistance(hashA, hashB) {
  const shorterLength = Math.min(hashA.length, hashB.length);
  let distance = 0;
  for (let charIndex = 0; charIndex < shorterLength; charIndex = charIndex + 1) {
    const valueA = parseInt(hashA[charIndex], 16);
    const valueB = parseInt(hashB[charIndex], 16);
    let xorValue = valueA ^ valueB;
    while (xorValue > 0) {
      distance = distance + (xorValue & 1);
      xorValue = xorValue >> 1;
    }
  }
  // 长度差出来的位也算不同，避免短 hash 被误判成重复。
  distance = distance + Math.abs(hashA.length - hashB.length) * 4;
  return distance;
}

// 距离 ≤ 阈值（默认 5）就是重复。阈值可传参，方便以后按实测效果调。
function isDuplicate(hashA, hashB, threshold = PHASH_DUPLICATE_THRESHOLD) {
  return hammingDistance(hashA, hashB) <= threshold;
}

// 去重分组结果：一组就是景色极为相近的一批照片，
// representativeId 是这组的代表照片（组里第一张），ids 是组里全部照片 id。

// 把一批 hash 分组：每张照片依次跟已有组的代表比，
// 距离 ≤ 阈值就进那组，否则自己开一组。分组只看 hash，不删照片。
function groupDuplicates(hashes) {
  const groups = [];
  hashes.forEach(function (photoHash) {
    let joinedGroup = null;
    groups.forEach(function (group) {
      if (joinedGroup !== null) {
        return;
      }
      const representativeHash = findHashById(hashes, group.representativeId);
      if (representativeHash !== null && isDuplicate(photoHash.hash, representativeHash)) {
        joinedGroup = group;
      }
    });
    if (joinedGroup !== null) {
        joinedGroup.ids.push(photoHash.id);
    } else {
      groups.push({ representativeId: photoHash.id, ids: [photoHash.id] });
    }
  });
  return groups;
}

// 在 hash 列表里按 id 找 hash 值，找不到返回 null。
function findHashById(hashes, photoId) {
  const matched = hashes.filter(function (photoHash) {
    return photoHash.id === photoId;
  });
  if (matched.length === 0) {
    return null;
  }
  return matched[0].hash;
}

// 从 32x32 灰度矩阵算 pHash，返回 64 位十六进制字符串（16 个字符）。
// 算法步骤（标准 pHash，见技术设计第 16 节）：
// 1. 对 32x32 灰度矩阵做二维离散余弦变换（2D DCT），能量集中到左上角；
// 2. 取左上 8x8 的低频系数（共 64 个）；
// 3. 算这 64 个系数中位数；
// 4. 每个系数大于中位数记 1、否则记 0，得到 64 位二进制串；
// 5. 每 4 位拼成一个十六进制字符，得到 16 字符的 hash。
// 注意：这里不依赖 Sharp，灰度矩阵由调用方用 Sharp 缩图到 32x32 后取像素得到。
function computePHashFromGrayscale(gray32) {
  const size = 32;
  const lowFrequencySize = 8;
  // 步骤 1：2D DCT。先对每一行做一维 DCT，再对每一列做一维 DCT，
  // 两次一维变换合起来就是二维变换，比直接算四重循环省一半计算量。
  const rowTransformed = [];
  for (let rowIndex = 0; rowIndex < size; rowIndex = rowIndex + 1) {
    rowTransformed.push(dctOneDimension(gray32[rowIndex]));
  }
  const dctCoefficients = [];
  for (let rowIndex = 0; rowIndex < size; rowIndex = rowIndex + 1) {
    const newRow = [];
    for (let columnIndex = 0; columnIndex < size; columnIndex = columnIndex + 1) {
      newRow.push(0);
    }
    dctCoefficients.push(newRow);
  }
  for (let columnIndex = 0; columnIndex < size; columnIndex = columnIndex + 1) {
    const columnValues = [];
    for (let rowIndex = 0; rowIndex < size; rowIndex = rowIndex + 1) {
      columnValues.push(rowTransformed[rowIndex][columnIndex]);
    }
    const columnTransformed = dctOneDimension(columnValues);
    for (let rowIndex = 0; rowIndex < size; rowIndex = rowIndex + 1) {
      dctCoefficients[rowIndex][columnIndex] = columnTransformed[rowIndex];
    }
  }
  // 步骤 2：取左上 8x8 低频系数。
  const lowFrequencyValues = [];
  for (let rowIndex = 0; rowIndex < lowFrequencySize; rowIndex = rowIndex + 1) {
    for (let columnIndex = 0; columnIndex < lowFrequencySize; columnIndex = columnIndex + 1) {
      lowFrequencyValues.push(dctCoefficients[rowIndex][columnIndex]);
    }
  }
  // 步骤 3：算中位数。
  const sortedValues = lowFrequencyValues.slice().sort(function (firstValue, secondValue) {
    return firstValue - secondValue;
  });
  const middleIndex = Math.floor(sortedValues.length / 2);
  const medianValue = sortedValues[middleIndex];
  // 步骤 4 + 5：大于中位数记 1、否则记 0，每 4 位拼一个十六进制字符。
  let hashText = '';
  for (let bitIndex = 0; bitIndex < lowFrequencyValues.length; bitIndex = bitIndex + 4) {
    let hexDigit = 0;
    for (let offset = 0; offset < 4; offset = offset + 1) {
      const bitValue = lowFrequencyValues[bitIndex + offset] > medianValue ? 1 : 0;
      hexDigit = hexDigit * 2 + bitValue;
    }
    hashText = hashText + hexDigit.toString(16);
  }
  return hashText;
}

// 一维 DCT-II（不带归一化系数，pHash 只关心系数的相对大小，系数可以不归一化）。
function dctOneDimension(inputValues) {
  const length = inputValues.length;
  const outputValues = [];
  for (let frequencyIndex = 0; frequencyIndex < length; frequencyIndex = frequencyIndex + 1) {
    let sum = 0;
    for (let sampleIndex = 0; sampleIndex < length; sampleIndex = sampleIndex + 1) {
      const angle = (Math.PI * frequencyIndex * (2 * sampleIndex + 1)) / (2 * length);
      sum = sum + inputValues[sampleIndex] * Math.cos(angle);
    }
    outputValues.push(sum);
  }
  return outputValues;
}

module.exports = {
    PHASH_DUPLICATE_THRESHOLD,
    hammingDistance,
    isDuplicate,
    groupDuplicates,
    computePHashFromGrayscale
}