import assert from 'node:assert';
process.env.DB_PATH = ':memory:';
process.env.PORT = '4199';
const { CATALOG, QUIZZES } = await import('./src/quizzes.js');
await import('./src/index.js');
const call = async (path, token, body) => {
  const r = await fetch('http://127.0.0.1:4199/api' + path, {
    method: body ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
    body: body && JSON.stringify(body),
  });
  return { status: r.status, data: await r.json() };
};
const signup = async (name, skills) =>
  (await call('/auth/signup', '', { name, email: name + '@test.local', password: 'test-' + name + '-pw', skills })).data.token;
// Answer key from the catalog; every answer index must be in range
assert.equal(CATALOG.length, 10);
for (const skill of CATALOG) {
  const quiz = QUIZZES[skill];
  assert.ok(quiz.length >= 5 && quiz.length <= 8, skill);
  for (const [, options, correct] of quiz) assert.ok(Number.isInteger(correct) && correct >= 0 && correct < options.length, skill);
}
const passing = (skill) => QUIZZES[skill].map((q) => q[2]);
const wrong = (skill) => QUIZZES[skill].map((q) => (q[2] + 1) % q[1].length);

const learner = await signup('learner'), mentor = await signup('mentor', ['React']);
assert.deepEqual((await call('/skills/catalog', '')).data, CATALOG);
assert.equal((await call('/me', 'nope')).status, 401);
assert.equal((await call('/auth/login', '', { email: 'learner@test.local', password: 'wrong-password' })).status, 401);
assert.equal((await call('/posts', learner, { description: 'Help with hooks', tags: ['React'], points: 100 })).status, 201);
assert.equal((await call('/posts', learner, { description: 'Bad tag here', tags: ['Docker'], points: 10 })).status, 400);
const id = (await call('/posts', mentor)).data[0].id;
assert.equal((await call('/posts', mentor)).data[0].eligible, false);
assert.deepEqual((await call('/posts', mentor)).data[0].missing, ['React']);
assert.equal((await call('/posts/' + id + '/accept', learner, {})).status, 400);
// Claimed but not yet verified: 403 on accept
assert.equal((await call('/posts/' + id + '/accept', mentor, {})).status, 403);
// Unclaimed skill: 403 on quiz
assert.equal((await call('/quiz/Python', learner)).status, 403);
assert.equal((await call('/quiz/React', learner)).status, 403);
// Mentor passes the React test, then the post is eligible
assert.equal((await call('/quiz/React', mentor)).status, 200);
assert.equal((await call('/quiz/React', mentor, { answers: passing('React') })).data.score, 100);
assert.equal((await call('/posts', mentor)).data[0].eligible, true);
assert.equal((await call('/posts/' + id + '/accept', mentor, {})).status, 201);
const session = (await call('/sessions', learner)).data[0].id;
assert.equal((await call('/sessions/' + session + '/complete', mentor, {})).status, 403);
assert.equal((await call('/sessions/' + session + '/complete', learner, {})).status, 200);
assert.equal((await call('/sessions/' + session + '/complete', learner, {})).status, 409);
assert.equal((await call('/me', learner)).data.points, 900);
assert.equal((await call('/me', mentor)).data.points, 1100);
assert.equal((await call('/sessions/' + session + '/feedback', learner, { rating: 4 })).status, 200);
assert.equal((await call('/me', mentor)).data.rating, 4);
assert.equal((await call('/leaderboard', learner)).data.mentors[0].name, 'mentor');
// Only verified mentors appear on the mentor leaderboard
assert.ok((await call('/leaderboard', learner)).data.mentors.every((m) => m.skills.length));
assert.ok(!(await call('/leaderboard', learner)).data.mentors.some((m) => m.name === 'learner'));
// Unclaim drops the mentor tag; reclaiming does not restore it
await call('/skills/claim', mentor, { skills: [] });
assert.deepEqual((await call('/skills/claim', mentor, { skills: ['React'] })).data.verified, []);
assert.equal((await call('/quiz/React', mentor)).status, 200);
assert.equal((await call('/quiz/React', mentor, { answers: passing('React') })).data.score, 100);
assert.deepEqual((await call('/me', mentor)).data.verified, ['React']);
// Inherited Object keys are not quizzes
assert.equal((await call('/quiz/constructor', learner)).status, 404);
assert.equal((await call('/quiz/__proto__', learner, { answers: [] })).status, 404);
assert.equal((await call('/quiz/toString', learner, { answers: [] })).status, 404);
// Failed test: retry within 10 minutes is 429
const quizzer = await signup('quizzer', ['Python']);
assert.equal((await call('/quiz/Python', quizzer)).status, 200);
assert.equal((await call('/quiz/Python', quizzer, { answers: wrong('Python') })).data.score, 0);
assert.equal((await call('/quiz/Python', quizzer)).status, 429);
assert.equal((await call('/quiz/Python', quizzer, { answers: passing('Python') })).status, 429);
// Unclaim + reclaim does not reset the cooldown
await call('/skills/claim', quizzer, { skills: [] });
await call('/skills/claim', quizzer, { skills: ['Python'] });
assert.equal((await call('/quiz/Python', quizzer)).status, 429);
assert.deepEqual((await call('/me', quizzer)).data.verified, []);
// Demo mentor from the seed
const demo = await call('/auth/login', '', { email: 'demo@skillswap.test', password: 'skillswap-demo' });
assert.equal(demo.status, 200);
const demoMe = (await call('/me', demo.data.token)).data;
assert.deepEqual(demoMe.skills.sort(), ['JavaScript', 'Python', 'React', 'SQL']);
assert.deepEqual(demoMe.verified.sort(), ['JavaScript', 'React']);
assert.equal((await call('/auth/login', '', { email: 'learner@test.local', password: 'test-learner-pw' })).status, 200);
const logged = await signup('logout');
assert.equal((await call('/auth/logout', logged, {})).status, 200);
assert.equal((await call('/me', logged)).status, 401);
// 900 points left: the second 600-point post cannot be accepted while the first is active
for (const n of [1, 2]) await call('/posts', learner, { description: 'Big request ' + n, tags: ['React'], points: 600 });
const [b, a] = (await call('/posts', mentor)).data;
assert.equal((await call('/posts/' + a.id + '/accept', mentor, {})).status, 201);
assert.equal((await call('/posts/' + b.id + '/accept', mentor, {})).status, 409);
console.log('smoke test passed');
process.exit(0);
