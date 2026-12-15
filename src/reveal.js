// Scroll-in animation props. On phones and touch screens a fast flick shows cards before they have
// faded in, which reads as blinking, so content is simply visible there.
const still = window.matchMedia('(max-width: 768px), (hover: none)').matches;

export const reveal = (margin) => (still
  ? { initial: false, animate: 'visible' }
  : { initial: 'hidden', whileInView: 'visible', viewport: { once: true, margin } });
