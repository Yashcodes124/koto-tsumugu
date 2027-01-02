import {createRoot} from 'react-dom/client';
import {MotionConfig} from 'motion/react';
import App from './App.tsx';
import {NotificationProvider} from './components/ui/NotificationProvider.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <MotionConfig reducedMotion="user">
    <NotificationProvider>
      <App />
    </NotificationProvider>
  </MotionConfig>
);
