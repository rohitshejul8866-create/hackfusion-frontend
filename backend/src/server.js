import authRoutes from './routes/auth.js';
import {pathToFileURL} from 'node:url';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import {z,ZodError} from 'zod';
import {client} from './config/database.js';
import {registration} from './validators/registration.js';
export const app=express();
app.use(helmet(),cors({origin:process.env.CORS_ORIGIN||'http://127.0.0.1:4173'}),express.json({limit:'32kb'}),rateLimit({windowMs:60000,limit:100}));
app.use('/api/auth',rateLimit({windowMs:60000,limit:10}));
app.use('/api/auth', authRoutes);
const credentials=z.object({email:z.string().email().max(254),password:z.string().min(12).max(128)}).strict();
const fail=(res,status)=>res.status(status).json({error:'Request failed'});
app.get('/api/health',(_,res)=>res.json({status:'ok'}));
app.post('/api/auth/register', async (req, res) => {
    const input = credentials.parse(req.body);
    const { error } = await client().auth.signUp(input);
    if (error) return fail(res, 400);
    res.status(202).json({ message: 'Check your email for verification' });
});
app.post('/api/auth/login', async (req, res) => {
    const input = credentials.parse(req.body);
    const { data, error } = await client().auth.signInWithPassword(input);
    if (error) return fail(res, 401);
    res.json({ session: data.session });
});
async function auth(req,res,next){const token=/^Bearer (\S+)$/.exec(req.headers.authorization||'')?.[1];if(!token)return fail(res,401);req.db=client(token);const {data,error}=await req.db.auth.getUser(token);if(error||!data.user?.email_confirmed_at)return fail(res,401);req.user=data.user;next();}
async function admin(req,res,next){const {data,error}=await req.db.from('admin_users').select('id').eq('id',req.user.id).maybeSingle();if(error||!data)return fail(res,403);next();}
app.get('/api/users/me',auth,(req,res)=>res.json({id:req.user.id,email:req.user.email}));
app.post('/api/registrations',auth,async(req,res)=>{const p=registration.parse(req.body);if(p.leaderEmail.toLowerCase()!==req.user.email.toLowerCase())return fail(res,403);const {data,error}=await req.db.rpc('register_team',{payload:p});if(error)return fail(res,error.code==='23505'?409:400);res.status(201).json(data);});
app.get('/api/teams/me',auth,async(req,res)=>{const {data,error}=await req.db.from('teams').select('*,team_members(*)').eq('leader_id',req.user.id);if(error)return fail(res,500);res.json(data);});
app.post('/api/submissions',auth,async(req,res)=>{const p=z.object({team_id:z.string().uuid(),title:z.string().trim().min(1).max(150),project_url:z.string().url().max(2048).refine(v=>v.startsWith('https://'))}).strict().parse(req.body);const {data,error}=await req.db.from('submissions').insert(p).select().single();if(error)return fail(res,400);res.status(201).json(data);});
app.get('/api/admin/dashboard',auth,admin,async(req,res)=>{const {data,error}=await req.db.from('registrations').select('*,teams(*)').limit(100);if(error)return fail(res,500);res.json(data);});
app.use((err,req,res,next)=>{if(err instanceof ZodError)return res.status(400).json({error:'Invalid input',issues:err.issues.map(({path,message})=>({path,message}))});return fail(res,err.status===400?400:500);});
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    if (!process.env.SUPABASE_URL || !process.env.SUPABASE_ANON_KEY) {
        throw new Error('Configure Supabase environment');
    }
    app.listen(Number(process.env.PORT || 5000));
}
