'use client';

import { useEffect, useState } from 'react';
import { Bookmark } from 'lucide-react';

export default function SaveToast() {
  const [message, setMessage] = useState('');

  useEffect(() => {
    let timer;
    const show = (event) => {
      setMessage(event.detail);
      clearTimeout(timer);
      timer = setTimeout(() => setMessage(''), 2400);
    };
    window.addEventListener('saved-toast', show);
    return () => {
      window.removeEventListener('saved-toast', show);
      clearTimeout(timer);
    };
  }, []);

  if (!message) return null;
  return <div className="save-toast" role="status"><Bookmark size={15}/>{message}</div>;
}
