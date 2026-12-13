// Input: the mouse and the few keys the game needs. It only records what was
// pressed; main.js decides what a click means.

export function createInput(canvas) {
  const input = {
    mouse: { x: -1, y: -1, inside: false },
    clicks: [],
    keys: [],
  };

  const scale = () => {
    const rect = canvas.getBoundingClientRect();
    return { sx: canvas.width / rect.width, sy: canvas.height / rect.height, rect };
  };

  canvas.addEventListener('mousemove', (e) => {
    const { sx, sy, rect } = scale();
    input.mouse.x = (e.clientX - rect.left) * sx;
    input.mouse.y = (e.clientY - rect.top) * sy;
    input.mouse.inside = true;
  });
  canvas.addEventListener('mouseleave', () => {
    input.mouse.inside = false;
  });
  canvas.addEventListener('click', (e) => {
    const { sx, sy, rect } = scale();
    input.clicks.push({ x: (e.clientX - rect.left) * sx, y: (e.clientY - rect.top) * sy });
  });
  window.addEventListener('keydown', (e) => {
    input.keys.push(e.key);
    if (['Tab', ' '].includes(e.key)) e.preventDefault();
  });

  input.drainClicks = () => input.clicks.splice(0, input.clicks.length);
  input.drainKeys = () => input.keys.splice(0, input.keys.length);
  return input;
}
