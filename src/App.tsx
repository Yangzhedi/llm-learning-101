import { useEffect } from 'react'
import { Layout, PageColumn } from './components/Layout'
import { TokenFlowBar } from './components/Pipeline'
import { ChapterPage } from './components/ChapterPage'
import { CHAPTER_MAP } from './data/curriculum'
import { useRoute, href } from './lib/router'
import Home from './pages/Home'
import Overview from './pages/Overview'
import Glossary from './pages/Glossary'
import MathSheet from './pages/MathSheet'

const SITE = '图解大模型'

export default function App() {
  const route = useRoute()
  const chapter = route.name === 'chapter' ? CHAPTER_MAP[route.id] : undefined

  useEffect(() => {
    const t =
      route.name === 'chapter' && chapter
        ? `${chapter.num}. ${chapter.short}`
        : route.name === 'overview'
          ? '一页看懂 LLM 全景图'
          : route.name === 'glossary'
            ? '小白术语白话词典'
            : route.name === 'math'
              ? '数学小抄'
              : ''
    document.title = t ? `${t} · ${SITE}` : `${SITE} · 零基础 LLM 自学书`
  }, [route, chapter])

  const top = chapter ? <TokenFlowBar active={chapter.pipeline.active} chapterId={chapter.id} /> : undefined

  return (
    <Layout route={route} top={top}>
      {route.name === 'chapter' && <ChapterPage id={route.id} />}
      {route.name !== 'chapter' && (
        <PageColumn>
          {route.name === 'home' && <Home />}
          {route.name === 'overview' && <Overview />}
          {route.name === 'glossary' && <Glossary term={route.term} isPop={route.isPop} />}
          {route.name === 'math' && <MathSheet topic={route.topic} isPop={route.isPop} />}
          {route.name === 'notfound' && (
            <p className="text-ink-2">
              这一页不存在。<a className="text-brand underline" href={href.home()}>回到首页</a>
            </p>
          )}
        </PageColumn>
      )}
    </Layout>
  )
}
