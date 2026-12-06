import { defineConfig } from 'astro/config';

import { publicEvidenceGraph } from './scripts/build/public-graph.mjs';
import { relativeAssetUrls } from './scripts/portability/rewrite-relative-assets.mjs';
import {
  PROTOTYPE_ROUTES,
  localOwnerReview,
} from './src/lib/presentation/routes';

export default defineConfig({
  // The dev toolbar overlaps the full-bleed body explorer HUD.
  devToolbar: { enabled: false },
  build: {
    assets: 'assets',
    assetsPrefix: '.',
  },
  integrations: [
    relativeAssetUrls(),
    publicEvidenceGraph({ keepUnpublished: localOwnerReview }),
    {
      name: 'sbla-local-owner-review-routes',
      hooks: {
        'astro:config:setup': ({ injectRoute }) => {
          if (!localOwnerReview()) return;
          for (const route of PROTOTYPE_ROUTES) injectRoute(route);
        },
      },
    },
  ],
  output: 'static',
});
