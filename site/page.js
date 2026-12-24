// The scroll: by hand, with the arrow keys, or with the two buttons.
const roll = document.getElementById('roll'), back = document.getElementById('back'), on = document.getElementById('on');
const still = matchMedia('(prefers-reduced-motion: reduce)');
const turn = (way) => roll.scrollBy({ left: way * roll.firstElementChild.offsetWidth * Math.max(1, Math.floor(roll.clientWidth / 420)), behavior: still.matches ? 'auto' : 'smooth' });
back.onclick = () => turn(-1);
on.onclick = () => turn(1);
const ends = () => { back.disabled = roll.scrollLeft < 8; on.disabled = roll.scrollLeft + roll.clientWidth > roll.scrollWidth - 8; };
roll.addEventListener('scroll', ends, { passive: true });
new ResizeObserver(ends).observe(roll);
