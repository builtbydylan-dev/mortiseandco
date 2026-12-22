/**
 * Times the frames. Returns a function to call on every one of them, which says true now and then on a device
 * that can't keep up, so whatever is being drawn can be made a little less sharp.
 */
export function createPace() {
  let last = 0;
  let pace = 16;
  let frames = 0;
  return (now: number) => {
    const gap = now - last;
    last = now;
    if (gap > 200) return false; // it was resting, not struggling
    pace += (gap - pace) * 0.05;
    if (++frames < 60 || pace < 34) return false;
    frames = 0;
    pace = 16;
    return true;
  };
}
