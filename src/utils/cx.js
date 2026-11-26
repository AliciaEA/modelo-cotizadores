/** Une clases CSS ignorando las vacías: cx('a', cond && 'b') → "a b" o "a". */
export const cx = (...clases) => clases.filter(Boolean).join(' ');
