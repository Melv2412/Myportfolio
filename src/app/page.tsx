import Header from '@/components/Header';
import Home from '@/components/Home';
import About from '@/components/About';
import Portfolio from '@/components/Portfolio';
import Skills from '@/components/Skills';
import Qualification from '@/components/Qualification';
import Services from '@/components/Services';
import Contact from '@/components/Contact';
import Footer from '@/components/Footer';
import Motion from '@/components/Motion';

export default function Page() {
  return (
    <>
      <a className="skip" href="#contenu">
        Aller au contenu
      </a>
      <Header />
      <main id="contenu">
        <Home />
        <About />
        <Portfolio />
        <Skills />
        <Qualification />
        <Services />
        <Contact />
      </main>
      <Footer />
      <Motion />
    </>
  );
}
