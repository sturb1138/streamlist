import { useState, useEffect } from 'react';
import Icon from './Icon.jsx';

// Shows an "Install app" button when the browser says StreamList can be installed.
function InstallButton() {
  const [installEvent, setInstallEvent] = useState(null);

  useEffect(() => {
    const handleBeforeInstall = (event) => {
      event.preventDefault(); // stop the browser's own mini pop-up; we show our button instead
      setInstallEvent(event);
    };
    const handleInstalled = () => setInstallEvent(null); // hide the button once installed

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  if (!installEvent) return null; // not installable (or already installed)

  const handleClick = async () => {
    installEvent.prompt(); // show the browser's install window
    await installEvent.userChoice; // wait for "Install" or "Cancel"
    setInstallEvent(null); // the saved event can only be used once
  };

  return (
    <button type="button" className="install-btn" onClick={handleClick} aria-label="Install app">
      <Icon name="install_desktop" />
      <span className="nav-label">Install app</span>
    </button>
  );
}

export default InstallButton;
