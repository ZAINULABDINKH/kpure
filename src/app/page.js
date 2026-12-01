import HomeEffects from '../components/home/HomeEffects'
import Header from '../components/home/Header'
import Hero from '../components/home/Hero'
import Reel from '../components/home/Reel'
import Stats from '../components/home/Stats'
import ServicesSection from '../components/home/ServicesSection'
import PureSection from '../components/home/PureSection'
import Brands from '../components/home/Brands'
import Expertise from '../components/home/Expertise'
import EndCTA from '../components/home/EndCTA'
import Footer from '../components/home/Footer'
import { SITE_INFO } from '../lib/siteInfo'
import { buildHomeJsonLd } from '../lib/seo'

export const metadata = {
  alternates: {
    canonical: SITE_INFO.domain,
  },
}

export default function Home() {
  const jsonLd = buildHomeJsonLd()

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HomeEffects key="kpure-home-effects" />

      <div id="page-container">
        <div id="scroll-indicator">
          <div id="scroll-indicator-bar" />
        </div>

        <Header introSync />
        <Hero />
        <Reel />
        <Stats />
        <ServicesSection />
        <PureSection />
        <Brands />
        <Expertise />
        <EndCTA />
        <Footer />
      </div>
    </>
  )
}
