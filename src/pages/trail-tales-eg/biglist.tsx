/**
 * 自己写轻量版虚拟列表：算可视区、只渲染可视区里的行，上下各留 5 行缓冲，同一时间渲染 20 行左右。
 * 约 100 行滚动不卡；同一时间只渲染 20 行左右（打开浏览器开发工具数一下）；滚动到底部没有白屏、没有跳动
 */
import {useState, useEffect, useMemo, useRef} from 'react';

import styles from '@/styles/trailtales.module.css'; 

export default function BigList() {
    const renderList = useMemo(() => {
        const list = [];
        for (let i = 0; i < 10000; i++) {
            const listItem  = {
                id: `id-${i}`,
                title: `我是标题${i}`,
                text: `我是内容${i}我是内容${i}我是内容${i}我是内容${i}我是内容${i}我是内容${i}我是内容${i}我是内容${i}我是内容${i}我是内容${i}`
            }
            list.push(listItem);
        }
        return list;
    }, [])

    return (
        <div className={styles.virtualcontainer}>
            <ul className={styles.ullist}>
                {renderList.map((item, index) => (
                    <li className={styles.lilist} key={item.id}>
                        <p>{item.title}</p>
                        <p>{item.text}</p>
                    </li>
                ))}
            </ul>
        </div>
    )
}
