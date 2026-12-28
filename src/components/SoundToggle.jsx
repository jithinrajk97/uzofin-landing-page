import { useSound } from '../context/SoundContext.jsx';
import './SoundToggle.scss';

export default function SoundToggle() {
  const { enabled, toggle } = useSound();
  return (
    <button
      type="button"
      className={`sound ${enabled ? 'is-on' : ''}`}
      onClick={(e) => {
        e.stopPropagation();
        toggle();
      }}
      aria-pressed={enabled}
      aria-label="Sound effects"
      title={enabled ? 'Mute sound effects' : 'Turn on sound effects'}
    >
      {[0, 1, 2, 3].map((i) => <span key={i} style={{ '--i': i }} />)}
    </button>
  );
}
