import About from './components/About'
import Candles from './components/Candles'
import Contact from './components/Contact'
import Header from './components/Header'
import Hero from './components/Hero'
import Path from './components/Path'
import Projects from './components/Projects'

export default function App() {
  return (
    <>
      <a className="skip-link" href="#projetos">Pular para os projetos</a>
      <Header />
      <main>
        <Hero />
        <Path />
        <Projects />
        <About />
      </main>
      <Contact />
      <Candles />
    </>
  )
}
