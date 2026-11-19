import Contact from '@/src/components/sections/Contact/Contact';
import LockScreen from '@/src/components/sections/LockScreen/LockScreen';
import Stage from '@/src/components/sections/Stage/Stage';
import Tools from '@/src/components/sections/Tools/Tools';

export default function Home() {
  return (
    <main>
      <LockScreen />
      <Stage />
      <Tools />
      <Contact />
    </main>
  );
}
