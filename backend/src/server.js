import { fileURLToPath, pathToFileURL } from 'node:url';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { z, ZodError } from 'zod';
import { client } from './config/database.js';
import { accessToken, browserOrigin } from './config/session.js';
import authRoutes from './routes/auth.js';
import { registration } from './validators/registration.js';

export const app = express();
const fallbackOrigin = 'http://127.0.0.1:4173';
const publicRoot = fileURLToPath(new URL('../../public/', import.meta.url));

app.disable('x-powered-by');
if (process.env.TRUST_PROXY_HOPS) {
    const hops = Number(process.env.TRUST_PROXY_HOPS);
    if (!Number.isInteger(hops) || hops < 0) throw new Error('Invalid TRUST_PROXY_HOPS');
    app.set('trust proxy', hops);
}
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'"],
            scriptSrcAttr: ["'none'"],
            styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
            fontSrc: ["'self'", 'https://fonts.gstatic.com'],
            imgSrc: ["'self'", 'data:', 'blob:', 'https://images7.alphacoders.com'],
            mediaSrc: ["'self'", 'data:', 'blob:'],
            connectSrc: ["'self'"],
            formAction: ["'none'"],
            baseUri: ["'none'"],
            objectSrc: ["'none'"],
            upgradeInsecureRequests: process.env.NODE_ENV === 'production' ? [] : null
        }
    }
}));

app.use('/api', cors({ origin: process.env.CORS_ORIGIN || process.env.APP_ORIGIN || fallbackOrigin }),
    browserOrigin, express.json({ limit: '32kb' }), rateLimit({ windowMs: 60_000, limit: 100 }),
    (_, res, next) => {
        res.set('Cache-Control', 'no-store');
        next();
    });
app.use('/api/auth', rateLimit({ windowMs: 60_000, limit: 10 }), authRoutes);

const fail = (res, status, error = 'Request failed') => res.status(status).json({ error });
const uuid = z.string().uuid();
const nullableText = z.string().trim().min(1).max(100).nullable();
const memberUpdate = z.object({
    id: uuid,
    name: z.string().trim().min(1).max(100).optional(),
    email: z.string().trim().email().max(254).nullable().optional(),
    phone: z.string().trim().regex(/^\+?[0-9(). -]{5,24}$/).nullable().optional()
}).strict().refine(({ name, email, phone }) => name !== undefined || email !== undefined || phone !== undefined);
const teamUpdate = z.object({
    college: nullableText.optional(),
    city: nullableText.optional(),
    member: memberUpdate.optional()
}).strict().refine(value => Object.keys(value).length > 0);

async function auth(req, res, next) {
    const token = accessToken(req);
    if (!token) return fail(res, 401);
    req.db = client(token);
    const { data, error } = await req.db.auth.getUser(token);
    if (error || !data.user?.email_confirmed_at) return fail(res, 401);
    req.user = data.user;
    next();
}

async function admin(req, res, next) {
    const { data, error } = await req.db.from('admin_users').select('id').eq('id', req.user.id).maybeSingle();
    if (error) return fail(res, 503);
    if (!data) return fail(res, 403);
    next();
}

app.get('/api/health', (_, res) => res.json({ status: 'ok' }));
app.get('/api/users/me', auth, (req, res) => res.json({ id: req.user.id, email: req.user.email }));
app.post('/api/registrations', auth, async (req, res) => {
    const payload = registration.parse(req.body);
    if (payload.leaderEmail.toLowerCase() !== req.user.email.toLowerCase()) return fail(res, 403);
    const { data, error } = await req.db.rpc('register_team', { payload });
    if (error?.code === '23505') return fail(res, 409, 'This leader or team name is already registered.');
    if (error) return fail(res, error.code === '22023' ? 400 : error.code === '42501' ? 403 : 503);
    res.status(201).json(data);
});

app.get('/api/teams/me', auth, async (req, res) => {
    const { data, error } = await req.db.from('teams')
        .select('*,team_members(*),registrations(id,status),submissions(id,title,project_url)')
        .eq('leader_id', req.user.id);
    if (error) return fail(res, 503);
    res.json(data);
});

app.patch('/api/teams/:id', auth, async (req, res) => {
    const team_id = uuid.parse(req.params.id);
    const patch = teamUpdate.parse(req.body);
    const { error } = await req.db.rpc('update_own_team', { target_team: team_id, patch });
    if (error) return fail(res, error.code === '42501' ? 403 : error.code === '22023' ? 400 : 503);
    res.status(204).end();
});

app.post('/api/submissions', auth, async (req, res) => {
    const payload = z.object({
        team_id: uuid,
        title: z.string().trim().min(1).max(150),
        project_url: z.string().url().max(2048).refine(url => url.startsWith('https://'))
    }).strict().parse(req.body);
    const { data, error } = await req.db.from('submissions').insert(payload).select().single();
    if (error?.code === '23505') return fail(res, 409, 'This team has already submitted a project.');
    if (error) return fail(res, error.code === '42501' ? 403 : 503);
    res.status(201).json(data);
});

app.get('/api/admin/dashboard', auth, admin, async (req, res) => {
    const { page, limit } = z.object({
        page: z.coerce.number().int().min(1).max(100_000).default(1),
        limit: z.coerce.number().int().min(1).max(100).default(25)
    }).strict().parse(req.query);
    const start = (page - 1) * limit;
    const { data, count, error } = await req.db.from('registrations')
        .select('id,status,created_at,teams(id,name,college,city)', { count: 'exact' })
        .order('created_at', { ascending: false })
        .order('id', { ascending: false })
        .range(start, start + limit - 1);
    if (error) return fail(res, 503);
    res.json({ registrations: data, page, limit, total: count });
});

app.patch('/api/admin/registrations/:id', auth, admin, async (req, res) => {
    const target_registration = uuid.parse(req.params.id);
    const { status } = z.object({ status: z.enum(['approved', 'rejected']) }).strict().parse(req.body);
    const { data, error } = await req.db.rpc('review_registration', { target_registration, next_status: status });
    if (error?.code === 'P0002') return fail(res, 404);
    if (error?.code === 'P0001') return fail(res, 409);
    if (error) return fail(res, error.code === '42501' ? 403 : error.code === '22023' ? 400 : 503);
    res.json({ status: data });
});

app.use('/api', (_, res) => fail(res, 404));
app.use(express.static(publicRoot, { index: false }));
app.get(['/', '/home', '/contact', '/faq', '/sponsors', '/problem-statement', '/register',
    '/login', '/signup', '/dashboard', '/reset-password', '/forgot-password', '/verify-email', '/admin'], (_, res) => {
    res.set('Cache-Control', 'no-cache');
    res.sendFile('index.html', { root: publicRoot });
});
app.use((error, _req, res, _next) => {
    if (error instanceof ZodError) {
        return res.status(400).json({
            error: 'Invalid input',
            issues: error.issues.map(({ path, message }) => ({ path, message }))
        });
    }
    const status = [400, 413, 415].includes(error.status) ? error.status : 500;
    return fail(res, status);
});

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    if (!process.env.SUPABASE_URL || !process.env.SUPABASE_ANON_KEY) {
        throw new Error('Configure Supabase environment');
    }
    if (process.env.NODE_ENV === 'production') {
        const origin = new URL(process.env.APP_ORIGIN || 'http://localhost');
        if (origin.protocol !== 'https:' || origin.origin !== process.env.APP_ORIGIN) {
            throw new Error('APP_ORIGIN must be an exact HTTPS origin in production');
        }
    }
    app.listen(Number(process.env.PORT || 5000), process.env.BIND_ADDRESS || '0.0.0.0');
}
