import { defineConfig, loadEnv } from 'vite';
import { resolve } from 'path';

function cleanUrlRewriteMiddleware(req, _res, next) {
    if (req.url) {
        const [pathname, query = ''] = req.url.split('?');
        const clean = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
        const routes = new Set([
            '/play',
            '/privacy',
            '/terms',
            '/refund',
            '/about',
            '/contact',
            '/guides',
            '/guides/drift-physics',
            '/guides/vehicles-comparison',
            '/guides/performance-settings',
            '/guides/multiplayer-guide',
            '/guides/monaco-grand-prix',
            '/guides/nurburgring-nordschleife',
            '/guides/stelvio-pass-transfagarasan',
            '/guides/tokyo-shuto-belgrade'
        ]);
        if (routes.has(clean)) {
            req.url = `${clean}.html${query ? `?${query}` : ''}`;
        }
    }
    next();
}

function landingOptimizationPlugin() {
    return {
        name: 'landing-optimization-plugin',
        enforce: 'post',
        configureServer(server) {
            server.middlewares.use(cleanUrlRewriteMiddleware);
        },
        configurePreviewServer(server) {
            server.middlewares.use(cleanUrlRewriteMiddleware);
        },
        transformIndexHtml(html, ctx) {
            const filename = ctx.filename || '';
            const normalized = filename.replace(/\\/g, '/');
            const isLanding = normalized.endsWith('/index.html') || normalized === 'index.html';
            const isLegalOrEditorial =
                normalized.endsWith('/privacy.html') ||
                normalized.endsWith('/terms.html') ||
                normalized.endsWith('/refund.html') ||
                normalized.endsWith('/404.html') ||
                normalized.endsWith('/about.html') ||
                normalized.endsWith('/contact.html') ||
                normalized.endsWith('/guides.html') ||
                normalized.includes('/guides/');

            if (!isLanding && !isLegalOrEditorial) return html;

            let out = html;
            if (isLanding) {
                out = out.replace(
                    /<link rel="stylesheet" crossorigin href="(\.\/assets\/main-[^"]+\.css)">/,
                    '<link id="deferred-css" rel="stylesheet" crossorigin href="$1" media="print"><noscript><link rel="stylesheet" crossorigin href="$1"></noscript>'
                );
            }
            if (isLegalOrEditorial) {
                out = out.replace(
                    /(href|src)="(?:\.\.\/|\.\/)(editorial\.css|js\/|images\/|fonts\/|manifest\.json|favicon\.ico)/g,
                    '$1="/$2'
                );
            }

            return out
                .replace(/<!--[\s\S]*?-->/g, '')
                .replace(/\n\s+/g, '\n')
                .replace(/\n{2,}/g, '\n');
        }
    };
}

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), '');
    const rootDir = import.meta.dirname || process.cwd();
    return {
        base: './',
        plugins: [landingOptimizationPlugin()],
        server: {
            port: 3000,
            open: true,
            host: '0.0.0.0',
            strictPort: false,
            hmr: {
                host: env.VITE_HMR_HOST || undefined,
                port: 3000,
                protocol: 'ws'
            },
            cors: {
                origin: '*'
            }
        },
        build: {
            outDir: 'dist',
            minify: 'oxc',
            cssMinify: true,
            reportCompressedSize: false,
            chunkSizeWarningLimit: 2000,
            rollupOptions: {
                input: {
                    main: resolve(rootDir, 'index.html'),
                    play: resolve(rootDir, 'play.html'),
                    privacy: resolve(rootDir, 'privacy.html'),
                    terms: resolve(rootDir, 'terms.html'),
                    refund: resolve(rootDir, 'refund.html'),
                    notFound: resolve(rootDir, '404.html'),
                    about: resolve(rootDir, 'about.html'),
                    contact: resolve(rootDir, 'contact.html'),
                    guides: resolve(rootDir, 'guides.html'),
                    guideDrift: resolve(rootDir, 'guides/drift-physics.html'),
                    guideVehicles: resolve(rootDir, 'guides/vehicles-comparison.html'),
                    guidePerformance: resolve(rootDir, 'guides/performance-settings.html'),
                    guideMultiplayer: resolve(rootDir, 'guides/multiplayer-guide.html'),
                    guideMonaco: resolve(rootDir, 'guides/monaco-grand-prix.html'),
                    guideNurburgring: resolve(rootDir, 'guides/nurburgring-nordschleife.html'),
                    guideStelvio: resolve(rootDir, 'guides/stelvio-pass-transfagarasan.html'),
                    guideTokyoBelgrade: resolve(rootDir, 'guides/tokyo-shuto-belgrade.html')
                },
                output: {
                    manualChunks(id) {
                        if (id.includes('mapbox-gl')) return 'mapbox-vendor';
                        if (id.includes('three')) return 'three-vendor';
                        if (
                            id.includes('multiplayer.js') ||
                            id.includes('mp-client.js') ||
                            id.includes('mp-interp.js') ||
                            id.includes('mp-protocol.js')
                        ) {
                            return 'mp-engine';
                        }
                        if (id.includes('audio.js') || id.includes('discovery.js')) {
                            return 'services-engine';
                        }
                    }
                }
            }
        },
        envPrefix: ['VITE_', 'MAPBOX_']
    };
});
