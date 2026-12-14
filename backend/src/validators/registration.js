import {z} from 'zod';
const name=z.string().trim().min(1).max(100);
export const registration=z.object({teamName:name,leaderName:name,leaderEmail:z.string().trim().email().max(254),memberTwo:name,memberThree:name,memberFour:name.optional()}).strict();
