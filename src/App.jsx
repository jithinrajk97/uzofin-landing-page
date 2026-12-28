import { useCallback, useState } from 'react';
import { SoundProvider } from './context/SoundContext.jsx';
import { useSmoothScroll } from './hooks/useSmoothScroll.js';
import Header from './components/Header.jsx';
import Preloader from './components/Preloader.jsx';
import SoundToggle from './components/SoundToggle.jsx';
import Hero from './sections/Hero/Hero.jsx';
import Partners from './sections/Partners/Partners.jsx';
import Business from './sections/Business/Business.jsx';
import Features from './sections/Features/Features.jsx';
import Developers from './sections/Developers/Developers.jsx';
import Support from './sections/Support/Support.jsx';
import Future from './sections/Future/Future.jsx';
import Footer from './sections/Footer/Footer.jsx';

export default function App() {
  const [ready, setReady] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const onLoaded = useCallback(() => setReady(true), []);
  const onGone = useCallback(() => setUnlocked(true), []);
  useSmoothScroll(unlocked);

  return (
    <SoundProvider>
      <a className="skip-link" href="#content">Skip to content</a>
      <Preloader onDone={onLoaded} onGone={onGone} />
      <Header />
      <main id="content">
        <Hero ready={ready} />
        <Partners />
        <Business />
        <Features />
        <Developers />
        <Support />
        <Future />
      </main>
      <Footer />
      <SoundToggle />
    </SoundProvider>
  );
}
