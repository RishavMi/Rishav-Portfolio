import Audience from '../components/Audience'
import Background from '../components/Background'
import Contact from '../components/Contact'
import Faq from '../components/Faq'
import Footer from '../components/Footer'
import Header from '../components/Header'
import Hero from '../components/Hero'
import Process from '../components/Process'
import Services from '../components/Services'
import StickyCta from '../components/StickyCta'
import Work from '../components/Work'

export default function HomePage() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header currentPath="/" />
      <main id="main" className="pb-24 lg:pb-0">
        <Hero />
        <Audience />
        <Services />
        <Process />
        <Work />
        <Background />
        <Faq />
        <Contact />
      </main>
      <Footer />
      <StickyCta />
    </>
  )
}
