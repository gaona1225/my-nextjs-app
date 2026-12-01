/**
 * 自己写轻量版虚拟列表：算可视区、只渲染可视区里的行，上下各留 5 行缓冲，同一时间渲染 20 行左右。
 * 约 100 行滚动不卡；同一时间只渲染 20 行左右（打开浏览器开发工具数一下）；滚动到底部没有白屏、没有跳动
 */
import {useState, useEffect, useMemo, useRef} from 'react';

import styles from '@/styles/trailtales.module.css'; 

const createList = () => {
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
}

export default function Virtuallist() {
    const ulRef = useRef(null);
    const firstLiRef = useRef(null);
    const lastLiRef = useRef(null);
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
        if (!firstLiRef.current || !lastLiRef.current) return;
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    if (entry.target === firstLiRef.current) {
                        setViewIndex(Math.max(viewIndex - 10, 0));
                    } else if (entry.target === lastLiRef.current) {
                        setViewIndex(Math.min(viewIndex + 10, 75));
                    }
                }
            })
        })

        firstLiRef.current && observer.observe(firstLiRef.current);
        lastLiRef.current && observer.observe(lastLiRef.current);
        return () => {
            observer.disconnect();
        }
    }, [viewIndex])

    return (
        <div className={styles.virtualcontainer}>
            <ul className={styles.ullist} ref={ulRef}>
                {renderList.map((item, index) => (
                    <li
                    className={styles.lilist} 
                    key={item.id}
                    ref = {index === renderList.length - 1 ? lastLiRef : index === 0 ? firstLiRef : null}>
                        <p>{item.title}</p>
                        <p>{item.text}</p>
                    </li>
                ))}
            </ul>
        </div>
    )
}
