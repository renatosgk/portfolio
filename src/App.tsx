import About from './components/About'
import Backdrop from './components/Backdrop'
import Contact from './components/Contact'
import Header from './components/Header'
import Projects from './components/Projects'
import Story from './components/Story'

export default function App() {
  return (
    <>
      <a className="skip-link" href="#projetos">Pular para os projetos</a>
      <Backdrop />
      <Header />
      <main>
        <Story />
        <Projects />
        <About />
      </main>
      <Contact />
    </>
  )
}
