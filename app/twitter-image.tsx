import OpenGraphImage, * as card from './opengraph-image';

// The same card as the Open Graph image. Declared here rather than passed through with
// `export ... from`, which the metadata loader doesn't follow when it reads alt and size.
// The twitter:image URL is cache-busted by a hash of this file alone, so edit this file too
// whenever the card changes, or X keeps showing the old one.
export const alt = card.alt;
export const size = card.size;
export const contentType = card.contentType;

export default OpenGraphImage;
