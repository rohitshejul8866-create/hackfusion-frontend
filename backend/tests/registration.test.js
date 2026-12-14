import {test} from 'node:test';
import assert from 'node:assert/strict';
import {registration} from '../src/validators/registration.js';
const valid={teamName:'Team',leaderName:'Leader',leaderEmail:'leader@example.com',memberTwo:'Two',memberThree:'Three'};
test('three and four members accepted',()=>{assert.ok(registration.safeParse(valid).success);assert.ok(registration.safeParse({...valid,memberFour:'Four'}).success)});
test('reject invalid email and injected role',()=>{assert.ok(!registration.safeParse({...valid,leaderEmail:'bad'}).success);assert.ok(!registration.safeParse({...valid,role:'admin'}).success)});
