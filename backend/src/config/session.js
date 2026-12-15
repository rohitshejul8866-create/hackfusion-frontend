const browserHeader = 'x-hackfusion-client';
const cookieOptions = () => ({
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/'
});
const cookieName = key => (process.env.NODE_ENV === 'production' ? '__Host-' : '') + 'hf_' + key;

export function isBrowser(req) {
    return req.get(browserHeader) === 'browser';
}

export function browserOrigin(req, res, next) {
    const origin = req.get('origin');
    const allowed = process.env.APP_ORIGIN || process.env.CORS_ORIGIN || 'http://127.0.0.1:4173';
    if (origin && origin !== allowed && req.method !== 'GET' && req.method !== 'HEAD') {
        return res.status(403).json({ error: 'Origin not allowed' });
    }
    next();
}

export function browserToken(req, key) {
    if (!isBrowser(req)) return undefined;
    const name = cookieName(key) + '=';
    const pair = req.get('cookie')?.split('; ').find(cookie => cookie.startsWith(name));
    return pair?.slice(name.length);
}

export function accessToken(req) {
    return /^Bearer (\S+)$/i.exec(req.get('authorization') || '')?.[1] || browserToken(req, 'access');
}

export function clearSession(res) {
    for (const key of ['access', 'refresh', 'remember']) res.clearCookie(cookieName(key), cookieOptions());
}

export function sendSession(req, res, session, remember = browserToken(req, 'remember') === '1') {
    if (!isBrowser(req)) return res.json({ session });
    res.cookie(cookieName('access'), session.access_token, {
        ...cookieOptions(),
        ...(remember && { maxAge: session.expires_in * 1000 })
    });
    const rememberedOptions = remember ? { maxAge: 7 * 24 * 60 * 60 * 1000 } : {};
    res.cookie(cookieName('refresh'), session.refresh_token, {
        ...cookieOptions(),
        ...rememberedOptions
    });
    if (remember) res.cookie(cookieName('remember'), '1', { ...cookieOptions(), ...rememberedOptions });
    else if (browserToken(req, 'remember')) res.clearCookie(cookieName('remember'), cookieOptions());
    return res.json({ signedIn: true });
}
