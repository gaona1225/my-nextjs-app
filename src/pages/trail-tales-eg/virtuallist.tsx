/**
 * 自己写轻量版虚拟列表：算可视区、只渲染可视区里的行，上下各留 5 行缓冲，同一时间渲染 20 行左右。
 * 约 100 行滚动不卡；同一时间只渲染 20 行左右（打开浏览器开发工具数一下）；滚动到底部没有白屏、没有跳动
 */
import {useState, useEffect, useMemo, useRef} from 'react';

import styles from '@/styles/trailtales.module.css'; 

const createList = () => {
    const list = [];
    for (let i = 0; i < 100; i++) {
        const listItem  = {
            id: `id-${i}`,
            title: `我是标题${i}`,
            text: `我是内容${i}我是内容${i}我是内容${i}我是内容${i}我是内容${i}我是内容${i}我是内容${i}我是内容${i}我是内容${i}我是内容${i}`
        }
        list.push(listItem);
    }
    return list;
}

function throttle(fn, timerScale = 100) {
    let prevTimer = 0;
    return function(...args) {
        let now = Date.now();
        if (now - prevTimer >= timerScale) {
            fn.call(this, ...args);
            prevTimer = now;
        }
    } 
}

export default function Virtuallist() {
    const ulRef = useRef(null);
    const [viewIndex, setViewIndex] = useState(0);
    const initData = useMemo(() => createList(), []);
    const renderList = useMemo(() => {
        const index = Math.max(viewIndex - 5, 0);
        return initData.slice(index, index + 30);
    }, [viewIndex])

    useEffect(() => {
        if (ulRef.current) {
            const _index = Math.max(viewIndex - 5, 0);
            ulRef.current.style.top = `${_index * 60}px`;
        }
    }, [viewIndex])

    useEffect(() => {
        const onScrollHandle = throttle(() => {
            // 每条li高度是60px
            const _scrollY = window.scrollY;
            const _inViewIndex = Math.floor(_scrollY / 60);
            setViewIndex(_inViewIndex);
        }, 100)
        window.addEventListener('scroll', onScrollHandle, { passive: true });

        return () => {
            window.removeEventListener('scroll', onScrollHandle);
        }
    }, [])

    return (
        <div className={styles.virtualcontainer}>
            <ul className={styles.ullist} ref={ulRef}>
                {renderList.map(item => (
                    <li className={styles.lilist} key={item.id}>
                        <p>{item.title}</p>
                        <p>{item.text}</p>
                    </li>
                ))}
            </ul>
        </div>
    )
}