// Theme preference, pure (no DOM): look = auto | light | dark, plus the "Nero OLED" switch that
// applies whenever the look is dark. 3.5.x stored 'oled' as a fourth look: read as dark + switch.
const LOOKS = ['auto', 'light', 'dark'];

export function readLocal(theme, oled) {
  if (theme === 'oled') return { theme: 'dark', oled: true };
  return { theme: LOOKS.includes(theme) ? theme : 'auto', oled: oled === '1' };
}

export function effective(theme, oled, deviceDark) {
  const dark = theme === 'dark' || (theme === 'auto' && deviceDark);
  return !dark ? 'light' : oled ? 'oled' : 'dark';
}
