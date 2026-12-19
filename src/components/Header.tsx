import React, { useState } from 'react';
import { SignatureMark } from './SignatureMark';

// Headshot: public/profile-avatar.jpg (352px crop of public/profile.jpeg). If it's missing or fails to load,
// fall back to the JM signature mark so the header never shows a broken image.
export const Header: React.FC = () => {
  const [photoFailed, setPhotoFailed] = useState(false);

  return (
    <header className="flex items-center gap-5">
      {photoFailed ? (
        <SignatureMark className="text-5xl sm:text-6xl" />
      ) : (
        <img
          src="/profile-avatar.jpg"
          alt="Joseph Musenge"
          width={88}
          height={88}
          onError={() => setPhotoFailed(true)}
          className="h-20 w-20 shrink-0 rounded-lg object-cover sm:h-[88px] sm:w-[88px]"
        />
      )}
      <div>
        <h1 className="font-serif text-2xl font-medium text-ink sm:text-3xl">
          Joseph Musenge
        </h1>
        <p className="mt-1 font-serif text-sm text-accent sm:whitespace-nowrap sm:text-lg md:text-xl">
          ML, infra, and distributed systems
        </p>
      </div>
    </header>
  );
};
