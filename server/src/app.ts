import express from 'express';
import cors from 'cors';
import path from 'path';
import authRoutes from './routes/auth';
import assetsRoutes from './routes/assets';
import assignmentsRoutes from './routes/assignments';
import locationsRoutes from './routes/locations';
import categoriesRoutes from './routes/categories';
import incidentsRoutes from './routes/incidents';
import usersRoutes from './routes/users';
import rpcRoutes from './routes/rpc';
import suppliesRoutes from './routes/supplies';
import supplyAssignmentsRoutes from './routes/supplyAssignments';
import supplyMovementsRoutes from './routes/supplyMovements';
import supplyItemsRoutes from './routes/supplyItems';
import supplyReceiptsRoutes from './routes/supplyReceipts';
import supplyIssuesRoutes from './routes/supplyIssues';
import supplyAdjustmentsRoutes from './routes/supplyAdjustments';
import loansRoutes from './routes/loans';
import memosRoutes from './routes/memos';
import auditRoutes from './routes/audit';
import auctionsRouter from './routes/auctions';
import { errorHandler } from './middleware/errorHandler';
import { requireAuth, requireAdmin } from './middleware/auth';
import healthRoutes from './routes/health';

export function createApp() {
    const app = express();

    // ═══════════════════════════════════════════════════════════════════════════
    // MIDDLEWARE (CORS FIRST)
    // ═══════════════════════════════════════════════════════════════════════════

    app.use(cors({
        origin: ['http://localhost:5173', 'http://localhost:3002', 'https://assets.mfwa.org'],
        credentials: true,
    }));

    // Pièces jointes des mémos : fichier (10 Mo max) encodé en base64 dans un corps JSON.
    // Un corps binaire brut est refusé (403 sans message) par le pare-feu de l'hébergeur.
    app.post('/api/memos/:id/attachments', express.json({ limit: '15mb' }));

    // 1 Mo : une signature (data URL PNG) dépasse la limite par défaut de 100 Ko.
    app.use(express.json({ limit: '1mb' }));
    app.use(express.urlencoded({ extended: true }));

    // ═══════════════════════════════════════════════════════════════════════════
    // API ROUTES (BEFORE STATIC FILES - CRITICAL!)
    // ═══════════════════════════════════════════════════════════════════════════

    app.use('/api/health', healthRoutes);
    app.use('/api/auth', authRoutes);
    app.use('/api/categories', categoriesRoutes);
    app.use('/api/assets', assetsRoutes);
    app.use('/api/assignments', assignmentsRoutes);
    app.use('/api/locations', requireAuth, requireAdmin, locationsRoutes);
    app.use('/api/supply-assignments', requireAuth, requireAdmin, supplyAssignmentsRoutes);
    app.use('/api/supply-movements', requireAuth, requireAdmin, supplyMovementsRoutes);
    app.use('/api/supply-items', requireAuth, requireAdmin, supplyItemsRoutes);
    app.use('/api/supply-receipts', requireAuth, requireAdmin, supplyReceiptsRoutes);
    app.use('/api/supply-issues', requireAuth, requireAdmin, supplyIssuesRoutes);
    app.use('/api/supply-adjustments', requireAuth, requireAdmin, supplyAdjustmentsRoutes);
    app.use('/api/loans', loansRoutes);
    app.use('/api/memos', memosRoutes);
    app.use('/api/incidents', incidentsRoutes);
    app.use('/api/users', usersRoutes);
    app.use('/api/rpc', rpcRoutes);
    app.use('/api/supplies', requireAuth, requireAdmin, suppliesRoutes);
    app.use('/api/auctions', auctionsRouter);
    app.use('/api/audit', requireAuth, auditRoutes);

    // ═══════════════════════════════════════════════════════════════════════════
    // STATIC FILES (AFTER API ROUTES)
    // ═══════════════════════════════════════════════════════════════════════════

    app.use(express.static(path.join(__dirname, '../public'), {
        maxAge: '1d',
        etag: false
    }));

    // ═══════════════════════════════════════════════════════════════════════════
    // SPA FALLBACK (must be AFTER static files, BEFORE error handler)
    // CRITICAL: Only fallback for non-API, non-static routes
    // ═══════════════════════════════════════════════════════════════════════════

    app.use((req, res) => {
        // If it's an API route that wasn't caught above, return 404 (don't serve SPA)
        if (req.path.startsWith('/api')) {
            return res.status(404).json({ error: 'API route not found', path: req.path });
        }

        // For all other routes (SPA routes), serve index.html
        res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.set('Pragma', 'no-cache');
        res.set('Expires', '0');
        res.sendFile(path.join(__dirname, '../public/index.html'));
    });

    // ═══════════════════════════════════════════════════════════════════════════
    // ERROR HANDLER (must be last)
    // ═══════════════════════════════════════════════════════════════════════════

    app.use(errorHandler);

    return app;
}