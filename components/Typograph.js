'use client';

import { useEffect } from 'react';
import { installTypograph } from '../lib/typograph';

/* Installs the site-wide typograph (lib/typograph.js) after hydration, so React never sees a server/client text mismatch */
export default function Typograph() {
  useEffect(() => installTypograph(document.body), []);
  return null;
}
