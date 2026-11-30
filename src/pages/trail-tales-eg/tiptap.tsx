/**
 * 在页面里搭一个最小编辑器：创建编辑器实例 + 基础扩展合集 + 文字样式与颜色两个扩展；字号自己写一个自定义扩展；立即渲染要关掉（immediatelyRender 关掉，防服务端渲染与客户端渲染不一致）。
 * 工具栏自己画一排按钮：加粗、颜色、字号下拉
 * 包版本固定2.1.0
 * npm i @tiptap/react@^2.1.0 @tiptap/starter-kit@^2.1.0 @tiptap/extension-color@^2.1.0 @tiptap/extension-text-style@^2.1.0 @tiptap/extension-list-item@^2.1.0
 * immediatelyRender: false // immediatelyRender 关掉，防服务端渲染与客户端渲染不一致
 * 访问地址：http://localhost:3000/trail-tales-eg/tiptap
 */

import { Color } from '@tiptap/extension-color'
import ListItem from '@tiptap/extension-list-item'
import TextStyle from '@tiptap/extension-text-style'
import { EditorProvider, useCurrentEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import React from 'react'

import { Mark } from '@tiptap/core'

import styles from '@/styles/trailtales.module.css'; 

const FontSizeMark = Mark.create({
    name: 'fontSize',
    addAttributes() {
        return {
        fontSize: {
            default: null,
            parseHTML(element) {
            return element.style.fontSize || null
            },
            renderHTML(attributes) {
            if (!attributes.fontSize) {
                return {}
            }
            return { style: 'font-size: ' + attributes.fontSize }
            },
        },
        }
    },
    parseHTML() {
        return [{ tag: 'span[style]' }]
    },
    renderHTML(renderProps) {
        const attributes = renderProps.HTMLAttributes || {}
        return ['span', attributes, 0]
    },
})

const FONT_SIZES = ['14px', '16px', '18px', '20px', '24px']

const MenuBar = () => {
  const { editor } = useCurrentEditor()

  if (!editor) {
    return null
  }

  const getContentHandle = () => {
    console.log('getContentHandle:', editor.getJSON())
  }

  const saveContentHandle = () => {
    console.log('saveContentHandle')
    editor.commands.setContent({
        type: 'doc',
        content: [
            {
                type: 'paragraph',
                content: [
                {
                    type: 'text',
                    text: 'Example Text',
                },
                ],
            },
        ],
    })
  }

  return (
    <div className={styles.controlgroup}>
        <div className="button-group">
            <button onClick={getContentHandle}>读取内容</button>
            <button onClick={saveContentHandle}>设置内容</button>
        </div>
        <div className="button-group">
          <input
            type="color"
            onInput={event => editor.chain().focus().setColor(event.target.value).run()}
            value={editor.getAttributes('textStyle').color||'black'}
            data-testid="setColor"
          />
          <button
            onClick={() => editor.chain().focus().setColor('#958DF1').run()}
            className={editor.isActive('textStyle', { color: '#958DF1' }) ? 'is-active' : ''}
            data-testid="setPurple"
          >
            Purple
          </button>
          <button
            onClick={() => editor.chain().focus().setColor('#F98181').run()}
            className={editor.isActive('textStyle', { color: '#F98181' }) ? 'is-active' : ''}
            data-testid="setRed"
          >
            Red
          </button>
          <button
            onClick={() => editor.chain().focus().setColor('#FBBC88').run()}
            className={editor.isActive('textStyle', { color: '#FBBC88' }) ? 'is-active' : ''}
            data-testid="setOrange"
          >
            Orange
          </button>
          <button
            onClick={() => editor.chain().focus().setColor('#FAF594').run()}
            className={editor.isActive('textStyle', { color: '#FAF594' }) ? 'is-active' : ''}
            data-testid="setYellow"
          >
            Yellow
          </button>
          <button
            onClick={() => editor.chain().focus().setColor('#70CFF8').run()}
            className={editor.isActive('textStyle', { color: '#70CFF8' }) ? 'is-active' : ''}
            data-testid="setBlue"
          >
            Blue
          </button>
          <button
            onClick={() => editor.chain().focus().setColor('#94FADB').run()}
            className={editor.isActive('textStyle', { color: '#94FADB' }) ? 'is-active' : ''}
            data-testid="setTeal"
          >
            Teal
          </button>
          <button
            onClick={() => editor.chain().focus().setColor('#B9F18D').run()}
            className={editor.isActive('textStyle', { color: '#B9F18D' }) ? 'is-active' : ''}
            data-testid="setGreen"
          >
            Green
          </button>
          <button
            onClick={() => editor.chain().focus().unsetColor().run()}
            data-testid="unsetColor"
          >
            Unset color
          </button>
          <select
            aria-label="字号"
            value=""
            onChange={event => {
                const size = event.target.value
                if (size) {
                editor.chain().focus().setMark('fontSize', { fontSize: size }).run()
                }
            }}
            >
            <option value="">字号</option>
            {FONT_SIZES.map(size => (
                <option key={size} value={size}>
                {size}
                </option>
            ))}
            </select>
        </div>
        <div className="button-group">
            <button
            onClick={() => editor.chain().focus().toggleBold().run()}
            disabled={
                !editor.can()
                .chain()
                .focus()
                .toggleBold()
                .run()
            }
            className={editor.isActive('bold') ? 'is-active' : ''}
            >
            Bold
            </button>
            <button
            onClick={() => editor.chain().focus().toggleItalic().run()}
            disabled={
                !editor.can()
                .chain()
                .focus()
                .toggleItalic()
                .run()
            }
            className={editor.isActive('italic') ? 'is-active' : ''}
            >
            Italic
            </button>
            <button
            onClick={() => editor.chain().focus().toggleStrike().run()}
            disabled={
                !editor.can()
                .chain()
                .focus()
                .toggleStrike()
                .run()
            }
            className={editor.isActive('strike') ? 'is-active' : ''}
            >
            Strike
            </button>
            <button
            onClick={() => editor.chain().focus().toggleCode().run()}
            disabled={
                !editor.can()
                .chain()
                .focus()
                .toggleCode()
                .run()
            }
            className={editor.isActive('code') ? 'is-active' : ''}
            >
            Code
            </button>
            <button onClick={() => editor.chain().focus().unsetAllMarks().run()}>
            Clear marks
            </button>
            <button onClick={() => editor.chain().focus().clearNodes().run()}>
            Clear nodes
            </button>
            <button
            onClick={() => editor.chain().focus().setParagraph().run()}
            className={editor.isActive('paragraph') ? 'is-active' : ''}
            >
            Paragraph
            </button>
            <button
            onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
            className={editor.isActive('heading', { level: 1 }) ? 'is-active' : ''}
            >
            H1
            </button>
            <button
            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
            className={editor.isActive('heading', { level: 2 }) ? 'is-active' : ''}
            >
            H2
            </button>
            <button
            onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
            className={editor.isActive('heading', { level: 3 }) ? 'is-active' : ''}
            >
            H3
            </button>
            <button
            onClick={() => editor.chain().focus().toggleHeading({ level: 4 }).run()}
            className={editor.isActive('heading', { level: 4 }) ? 'is-active' : ''}
            >
            H4
            </button>
            <button
            onClick={() => editor.chain().focus().toggleHeading({ level: 5 }).run()}
            className={editor.isActive('heading', { level: 5 }) ? 'is-active' : ''}
            >
            H5
            </button>
            <button
            onClick={() => editor.chain().focus().toggleHeading({ level: 6 }).run()}
            className={editor.isActive('heading', { level: 6 }) ? 'is-active' : ''}
            >
            H6
            </button>
            <button
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            className={editor.isActive('bulletList') ? 'is-active' : ''}
            >
            Bullet list
            </button>
            <button
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            className={editor.isActive('orderedList') ? 'is-active' : ''}
            >
            Ordered list
            </button>
            <button
            onClick={() => editor.chain().focus().toggleCodeBlock().run()}
            className={editor.isActive('codeBlock') ? 'is-active' : ''}
            >
            Code block
            </button>
            <button
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
            className={editor.isActive('blockquote') ? 'is-active' : ''}
            >
            Blockquote
            </button>
            <button onClick={() => editor.chain().focus().setHorizontalRule().run()}>
            Horizontal rule
            </button>
            <button onClick={() => editor.chain().focus().setHardBreak().run()}>
            Hard break
            </button>
            <button
            onClick={() => editor.chain().focus().undo().run()}
            disabled={
                !editor.can()
                .chain()
                .focus()
                .undo()
                .run()
            }
            >
            Undo
            </button>
            <button
            onClick={() => editor.chain().focus().redo().run()}
            disabled={
                !editor.can()
                .chain()
                .focus()
                .redo()
                .run()
            }
            >
            Redo
            </button>
        </div>
    </div>
  )
}

const extensions = [
  Color.configure({ types: [TextStyle.name, ListItem.name] }),
  TextStyle.configure({ types: [ListItem.name] }),
  FontSizeMark,
  StarterKit.configure({
    bulletList: {
      keepMarks: true,
      keepAttributes: false, // TODO : Making this as `false` becase marks are not preserved when I try to preserve attrs, awaiting a bit of help
    },
    orderedList: {
      keepMarks: true,
      keepAttributes: false, // TODO : Making this as `false` becase marks are not preserved when I try to preserve attrs, awaiting a bit of help
    },
  }),
]

const content = `
<h2>
  Hi there,
</h2>
<p>
  this is a <em>basic</em> example of <strong>Tiptap</strong>. Sure, there are all kind of basic text styles you’d probably expect from a text editor. But wait until you see the lists:
</p>
<ul>
  <li>
    That’s a bullet list with one …
  </li>
  <li>
    … or two list items.
  </li>
</ul>
<p>
  Isn’t that great? And all of that is editable. But wait, there’s more. Let’s try a code block:
</p>
<pre><code class="language-css">body {
  display: none;
}</code></pre>
<p>
  I know, I know, this is impressive. It’s only the tip of the iceberg though. Give it a try and click a little bit around. Don’t forget to check the other examples too.
</p>
<blockquote>
  Wow, that’s amazing. Good work, boy! 👏
  <br />
  — Mom
</blockquote>
`

export default () => {
  return (
    <div className={styles.container}>
        <EditorProvider slotBefore={<MenuBar />} extensions={extensions} immediatelyRender={false} content={content}></EditorProvider>
    </div>
  )
}