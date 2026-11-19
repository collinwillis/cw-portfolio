import About from '@/src/components/sections/About/About';
import Contact from '@/src/components/sections/Contact/Contact';
import LockScreen from '@/src/components/sections/LockScreen/LockScreen';
import Stage from '@/src/components/sections/Stage/Stage';
import Toolbox from '@/src/components/sections/Toolbox/Toolbox';

export default function Home() {
  return (
    <main>
      <LockScreen />
      <Stage />
      <About />
      <Toolbox />
      <Contact />
    </main>
  );
}
