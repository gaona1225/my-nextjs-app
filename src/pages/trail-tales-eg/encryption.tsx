/**
 * 固定版本"bcryptjs": "^2.4.3"
 * npm i bcryptjs@2.4.3
 */
import { useState } from 'react'
import { Input, Button, message} from 'antd';

import bcrypt from 'bcryptjs';
import styles from '@/styles/trailtales.module.css'; 

const encryptStr = (str: string, saltLevel: number) => {
    const salt = bcrypt.genSaltSync(saltLevel);
    const hash = bcrypt.hashSync(str, salt);
    return hash;
}

export default function Encryption() {
    const [inputVal, setInputVal] = useState('');
    const [inputComVal, setInputComVal] = useState('');
    const [enText10, setEnText10] = useState('');
    const [enText12, setEnText12] = useState('');
    const [comFlag, setComFlag] = useState(false);
    const [enCompareFlag, setEnCompareFlag] = useState(false);
    const [comSyncFlag, setComSyncFlag] = useState(false);
    const [enCompareSyncFlag, setEnCompareSyncFlag] = useState(false);

    const enHandle10 = () => {
        if (inputVal === '') {
            message.error('please input password.');
            return;
        }
        setEnText10(encryptStr(inputVal, 10))
    }

    const enHandle12 = () => {
        if (inputVal === '') {
            message.error('please input password.');
            return;
        }
        setEnText12(encryptStr(inputVal, 12))
    }

    const enCompHandle10 = async () => {
        if (inputVal === '' || inputComVal === '') {
            message.error('please input password.');
            return;
        }
        const returnHash = encryptStr(inputVal, 10);
        const compResult = await bcrypt.compare(inputComVal, returnHash);
        setEnCompareFlag(compResult);
        setComFlag(true);
    }

    const enCompSyncHandle10 = () => {
        if (inputVal === '' || inputComVal === '') {
            message.error('please input password.');
            return;
        }
        const returnHash = encryptStr(inputVal, 10);
        const compResult = bcrypt.compareSync(inputComVal, returnHash);
        setEnCompareSyncFlag(compResult);
        setComSyncFlag(true);
    }
    return (
        <div className={styles.container}>
            <p>原密码<Input onChange={e => setInputVal(e.target.value)} placeholder='please input password'></Input></p>
            <p>比对密码<Input onChange={e => setInputComVal(e.target.value)} placeholder='please input password again'></Input></p>
            <p><Button onClick={enHandle10}>10位盐加密:</Button></p>
            <p>10位盐加密结果是：{enText10}</p>
            <p><Button onClick={enHandle12}>12位盐加密:</Button></p>
            <p>12位盐加密结果是：{enText12}</p>
            <p><Button onClick={enCompHandle10}>10位盐加密比对:</Button></p>
            <p>10位盐加密比对结果是：{comFlag ? <span className={enCompareFlag ? styles.comsuccess : styles.comerror}>{enCompareFlag ? '比对成功' : '比对失败'}</span> : null}</p>
            <p><Button onClick={enCompSyncHandle10}>10位盐加密同步比对:</Button></p>
            <p>10位盐加密比对结果是：{comSyncFlag ? <span className={enCompareSyncFlag ? styles.comsuccess : styles.comerror}>{enCompareSyncFlag ? '同步比对成功' : '同步比对失败'}</span> : null}</p>
        </div>
    )
}