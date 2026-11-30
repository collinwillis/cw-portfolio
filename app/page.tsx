import Contact from '@/src/components/sections/Contact/Contact';
import LockScreen from '@/src/components/sections/LockScreen/LockScreen';
import Stage from '@/src/components/sections/Stage/Stage';
import Work from '@/src/components/sections/Work/Work';
import { profile } from '@/src/content/site';
import { LOCK_READY_SCRIPT } from '@/src/lib/clock';

export default function Home() {
  return (
    <main>
      <h1 className="visually-hidden">{profile.name}</h1>
      <LockScreen />
      {/* Paints the visitor's time into the lock screen and starts its entrance before hydration */}
      <script dangerouslySetInnerHTML={{ __html: LOCK_READY_SCRIPT }} />
      <Stage />
      <Work />
      <Contact />
    </main>
  );
}
