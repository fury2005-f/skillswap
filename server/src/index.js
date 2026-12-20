import express from 'express';
import Joi from 'joi';
import { seedDemo } from './demo.js';
import crypto from 'node:crypto';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { CATALOG, QUIZZES } from './quizzes.js';

const dbPath = process.env.DB_PATH || fileURLToPath(new URL('../data/skillswap.db', import.meta.url));
if (dbPath !== ':memory:') fs.mkdirSync(path.dirname(dbPath), { recursive: true });
const db = new DatabaseSync(dbPath);

db.exec(`
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL, password TEXT NOT NULL,
  points INTEGER NOT NULL DEFAULT 1000, skills TEXT NOT NULL DEFAULT '[]', verified TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now')));
CREATE TABLE IF NOT EXISTS tokens (token TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id));
CREATE TABLE IF NOT EXISTS posts (
  id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL REFERENCES users(id), description TEXT NOT NULL,
  tags TEXT NOT NULL, points INTEGER NOT NULL, status TEXT NOT NULL DEFAULT 'open',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now')));
CREATE TABLE IF NOT EXISTS sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT, post_id INTEGER NOT NULL UNIQUE REFERENCES posts(id),
  mentor_id INTEGER NOT NULL REFERENCES users(id), status TEXT NOT NULL DEFAULT 'active',
  rating INTEGER, comment TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now')));
CREATE TABLE IF NOT EXISTS quiz_attempts (
  user_id INTEGER NOT NULL REFERENCES users(id), skill TEXT NOT NULL, started_at INTEGER, failed_at INTEGER,
  PRIMARY KEY (user_id, skill));
`);

const all = (sql, ...p) => db.prepare(sql).all(...p);
const get = (sql, ...p) => db.prepare(sql).get(...p);
const run = (sql, ...p) => db.prepare(sql).run(...p);

const hash = (password, salt = crypto.randomBytes(16).toString('hex')) =>
  `${salt}:${crypto.scryptSync(password, salt, 64).toString('hex')}`;
const matches = (password, stored) =>
  crypto.timingSafeEqual(Buffer.from(hash(password, stored.split(':')[0])), Buffer.from(stored));

// Demo data so a fresh install is not blank. These accounts get random passwords, so nobody can log in as them.
if (!get('SELECT 1 FROM users')) {
  for (const [name, email, skills, description, tags, points] of [
    ['Sarah Johnson', 'sarah@demo.local', ['React', 'JavaScript'], 'Looking for help with React hooks and useEffect dependencies in my todo app.', ['React', 'JavaScript'], 150],
    ['Mike Chen', 'mike@demo.local', ['DevOps', 'Node.js'], 'Need guidance setting up CI/CD with GitHub Actions for a Node.js app.', ['DevOps', 'Node.js'], 200],
    ['Emily Davis', 'emily@demo.local', ['Python', 'Data Science'], 'Help needed with pandas and matplotlib for a data visualisation project.', ['Python', 'Data Science'], 120],
  ]) {
    const { lastInsertRowid: id } = run('INSERT INTO users (name,email,password,skills) VALUES (?,?,?,?)',
      name, email, hash(crypto.randomBytes(24).toString('hex')), JSON.stringify(skills));
    run('INSERT INTO posts (user_id,description,tags,points) VALUES (?,?,?,?)', id, description, JSON.stringify(tags), points);
  }
}
// Demo mentor, seeded by email so it also appears in an existing database. Log in with demo@skillswap.test / skillswap-demo
if (!get('SELECT 1 FROM users WHERE email = ?', 'demo@skillswap.test')) {
  const { lastInsertRowid: id } = run('INSERT INTO users (name,email,password,skills,verified) VALUES (?,?,?,?,?)',
    'Demo Mentor', 'demo@skillswap.test', hash('skillswap-demo'),
    JSON.stringify(['React', 'JavaScript', 'Python', 'SQL']), JSON.stringify(['React', 'JavaScript']));
  run('INSERT INTO posts (user_id,description,tags,points) VALUES (?,?,?,?)', id,
    'Need help with GROUP BY and joins for a monthly sales report.', JSON.stringify(['SQL']), 80);
}

seedDemo({ get, run, hash, randomPassword: () => crypto.randomBytes(24).toString('hex') });

const fail = (status, message) => Object.assign(new Error(message), { status });
const check = (schema, body) => {
  const { value, error } = Joi.object(schema).validate(body);
  if (error) throw fail(400, error.message);
  return value;
};
const email = Joi.string().trim().lowercase().email({ tlds: false }).required();
const issueToken = (userId) => {
  const token = crypto.randomBytes(32).toString('hex');
  run('INSERT INTO tokens VALUES (?,?)', token, userId);
  return { token };
};
const skillList = Joi.array().items(Joi.string().valid(...CATALOG)).unique();
// Verified skills (mentor tags) that a set of tags is missing, compared case-insensitively
const missingFor = (user, tags) => {
  const verified = JSON.parse(user.verified).map((s) => s.toLowerCase());
  return tags.filter((t) => !verified.includes(t.toLowerCase()));
};

const app = express();
app.use(express.json());

app.get('/api/skills/catalog', (req, res) => res.json(CATALOG));

app.post('/api/auth/signup', (req, res) => {
  const v = check({
    name: Joi.string().trim().min(2).max(100).required(), email, password: Joi.string().min(6).max(200).required(),
    skills: skillList.default([]),
  }, req.body);
  if (get('SELECT 1 FROM users WHERE email = ?', v.email)) throw fail(409, 'That email is already registered');
  const { lastInsertRowid } = run('INSERT INTO users (name,email,password,skills) VALUES (?,?,?,?)', v.name, v.email, hash(v.password), JSON.stringify(v.skills));
  res.json(issueToken(lastInsertRowid));
});

app.post('/api/auth/login', (req, res) => {
  const v = check({ email, password: Joi.string().max(200).required() }, req.body);
  const user = get('SELECT * FROM users WHERE email = ?', v.email);
  if (!user || !matches(v.password, user.password)) throw fail(401, 'Wrong email or password');
  res.json(issueToken(user.id));
});

// Everything below needs a signed-in user
app.use('/api', (req, res, next) => {
  req.token = (req.headers.authorization || '').replace(/^Bearer /, '');
  req.user = get('SELECT u.* FROM users u JOIN tokens t ON t.user_id = u.id WHERE t.token = ?', req.token);
  if (!req.user) throw fail(401, 'Please sign in');
  next();
});

app.post('/api/auth/logout', (req, res) => {
  run('DELETE FROM tokens WHERE token = ?', req.token);
  res.json({ ok: true });
});

const profile = (u) => ({
  id: u.id, name: u.name, email: u.email, points: u.points, joinedDate: u.created_at,
  skills: JSON.parse(u.skills), verified: JSON.parse(u.verified),
  ...get(`SELECT ROUND(AVG(CASE WHEN s.mentor_id = ?1 THEN s.rating END), 1) AS rating,
            COUNT(*) AS totalSessions,
            COUNT(CASE WHEN s.status = 'completed' THEN 1 END) AS completedSessions,
            COALESCE(SUM(CASE WHEN s.mentor_id = ?1 AND s.status = 'completed' THEN p.points END), 0) AS earned
          FROM sessions s JOIN posts p ON p.id = s.post_id WHERE s.mentor_id = ?1 OR p.user_id = ?1`, u.id),
});
app.get('/api/me', (req, res) => res.json(profile(req.user)));

// Replaces the claimed skills. Mentor tags only stay for skills still claimed.
app.post('/api/skills/claim', (req, res) => {
  const { skills } = check({ skills: skillList.required() }, req.body);
  run('UPDATE users SET skills = ?, verified = ? WHERE id = ?', JSON.stringify(skills),
    JSON.stringify(JSON.parse(req.user.verified).filter((s) => skills.includes(s))), req.user.id);
  res.json(profile(get('SELECT * FROM users WHERE id = ?', req.user.id)));
});

app.get('/api/posts', (req, res) => res.json(all(
  `SELECT p.*, u.name AS posterName FROM posts p JOIN users u ON u.id = p.user_id ORDER BY p.id DESC LIMIT 100`
).map((p) => {
  const tags = JSON.parse(p.tags);
  const missing = missingFor(req.user, tags);
  return {
    id: String(p.id), description: p.description, tags, pointsOffered: p.points,
    posterName: p.posterName, createdAt: p.created_at, status: p.status, mine: p.user_id === req.user.id,
    eligible: missing.length === 0, missing,
  };
})));

app.post('/api/posts', (req, res) => {
  const v = check({
    description: Joi.string().trim().min(5).max(1000).required(),
    tags: Joi.array().items(Joi.string().valid(...CATALOG)).min(1).max(10).required(),
    points: Joi.number().integer().min(1).max(1000).required(),
  }, req.body);
  if (v.points > req.user.points) throw fail(400, 'You do not have that many points');
  run('INSERT INTO posts (user_id,description,tags,points) VALUES (?,?,?,?)', req.user.id, v.description, JSON.stringify(v.tags), v.points);
  res.status(201).json({ ok: true });
});

app.post('/api/posts/:id/accept', (req, res) => {
  const post = get('SELECT * FROM posts WHERE id = ?', req.params.id);
  if (!post) throw fail(404, 'Post not found');
  if (post.user_id === req.user.id) throw fail(400, 'You cannot mentor your own post');
  const missing = missingFor(req.user, JSON.parse(post.tags));
  if (missing.length) throw fail(403, `Verify ${missing.join(', ')} to mentor this`);
  if (post.status !== 'open') throw fail(409, 'This post has already been accepted');
  // Points already promised to other active sessions cannot be promised twice
  const { free } = get(`SELECT points - (SELECT COALESCE(SUM(p.points), 0) FROM sessions s JOIN posts p ON p.id = s.post_id
    WHERE p.user_id = ?1 AND s.status = 'active') AS free FROM users WHERE id = ?1`, post.user_id);
  if (post.points > free) throw fail(409, 'The learner no longer has enough free points for this post');
  run('INSERT INTO sessions (post_id, mentor_id) VALUES (?,?)', post.id, req.user.id);
  run("UPDATE posts SET status = 'accepted' WHERE id = ?", post.id);
  res.status(201).json({ ok: true });
});

const sessionSql = `SELECT s.*, p.user_id AS learner_id, p.points, p.tags, m.name AS mentorName, l.name AS learnerName
  FROM sessions s JOIN posts p ON p.id = s.post_id JOIN users m ON m.id = s.mentor_id JOIN users l ON l.id = p.user_id`;

app.get('/api/sessions', (req, res) => res.json(
  all(`${sessionSql} WHERE s.mentor_id = ?1 OR p.user_id = ?1 ORDER BY s.id DESC`, req.user.id).map((s) => ({
    id: String(s.id), mentorName: s.mentorName, learnerName: s.learnerName, skill: JSON.parse(s.tags).join(', '),
    status: s.status, createdAt: s.created_at, pointsOffered: s.points, rated: s.rating !== null,
    role: s.mentor_id === req.user.id ? 'mentor' : 'learner',
  }))
));

// Only the learner (who pays) can complete a session
const ownSession = (req) => {
  const s = get(`${sessionSql} WHERE s.id = ?`, req.params.id);
  if (!s) throw fail(404, 'Session not found');
  if (s.learner_id !== req.user.id) throw fail(403, 'Only the learner can do that');
  return s;
};

app.post('/api/sessions/:id/complete', (req, res) => {
  const s = ownSession(req);
  if (s.status !== 'active') throw fail(409, 'Session is already completed');
  if (req.user.points < s.points) throw fail(400, 'Not enough points');
  db.exec('BEGIN');
  try {
    run('UPDATE users SET points = points - ? WHERE id = ?', s.points, s.learner_id);
    run('UPDATE users SET points = points + ? WHERE id = ?', s.points, s.mentor_id);
    run("UPDATE sessions SET status = 'completed' WHERE id = ?", s.id);
    run("UPDATE posts SET status = 'completed' WHERE id = ?", s.post_id);
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
  res.json({ ok: true });
});

app.post('/api/sessions/:id/feedback', (req, res) => {
  const v = check({ rating: Joi.number().integer().min(1).max(5).required(), comment: Joi.string().allow('').max(1000).default('') }, req.body);
  const s = ownSession(req);
  if (s.status !== 'completed') throw fail(400, 'Complete the session first');
  if (s.rating !== null) throw fail(409, 'You already rated this session');
  run('UPDATE sessions SET rating = ?, comment = ? WHERE id = ?', v.rating, v.comment, s.id);
  res.json({ ok: true });
});

app.get('/api/leaderboard', (req, res) => {
  const people = all('SELECT * FROM users').map(profile);
  const sessions = all(`${sessionSql} WHERE s.status = 'completed'`);
  const mentors = people
    .filter((u) => u.verified.length)
    .map((u) => {
      const done = sessions.filter((s) => s.mentor_id === u.id).length;
      return {
        id: u.id, name: u.name, points: u.points, rating: u.rating ?? 0, sessionsCompleted: done,
        skills: u.verified,
        badge: done >= 20 ? 'Expert' : done >= 5 ? 'Professional' : 'Member',
      };
    })
    .sort((a, b) => b.points - a.points || b.rating - a.rating)
    .slice(0, 20);
  const learners = people
    .map((u) => {
      const mine = sessions.filter((s) => s.learner_id === u.id);
      const topics = [...new Set(mine.flatMap((s) => JSON.parse(s.tags)))];
      return {
        id: u.id, name: u.name, pointsSpent: mine.reduce((n, s) => n + s.points, 0),
        sessionsCompleted: mine.length, skillsLearned: topics.length, favoriteTopics: topics.slice(0, 3),
      };
    })
    .filter((l) => l.sessionsCompleted)
    .sort((a, b) => b.pointsSpent - a.pointsSpent)
    .slice(0, 10);
  res.json({ mentors, learners });
});

const MINUTE = 60_000;
// Shared by GET and POST: the skill must be in the catalog and claimed, and no failed attempt may be cooling down
const quizGate = (req) => {
  const skill = req.params.skill;
  if (!Object.hasOwn(QUIZZES, skill)) throw fail(404, 'No quiz for that skill yet');
  if (!JSON.parse(req.user.skills).includes(skill)) throw fail(403, 'Claim this skill before taking its test');
  const attempt = get('SELECT failed_at FROM quiz_attempts WHERE user_id = ? AND skill = ?', req.user.id, skill);
  if (attempt?.failed_at && Date.now() - attempt.failed_at < 10 * MINUTE) throw fail(429, 'Wait 10 minutes after a failed test');
  return skill;
};

app.get('/api/quiz/:skill', (req, res) => {
  const skill = quizGate(req);
  run(`INSERT INTO quiz_attempts (user_id, skill, started_at) VALUES (?,?,?)
    ON CONFLICT (user_id, skill) DO UPDATE SET started_at = excluded.started_at`, req.user.id, skill, Date.now());
  res.json(QUIZZES[skill].map(([question, options]) => ({ question, options })));
});

app.post('/api/quiz/:skill', (req, res) => {
  const skill = quizGate(req);
  const quiz = QUIZZES[skill];
  const { answers } = check({ answers: Joi.array().items(Joi.number().integer().allow(null)).max(quiz.length).required() }, req.body);
  const attempt = get('SELECT started_at FROM quiz_attempts WHERE user_id = ? AND skill = ?', req.user.id, skill);
  if (!attempt?.started_at) throw fail(400, 'Start the test first');
  if (Date.now() - attempt.started_at > 11 * MINUTE) throw fail(400, 'Time is up, start the test again');
  const correct = quiz.filter((q, i) => answers[i] === q[2]).length;
  const score = Math.round((correct / quiz.length) * 100);
  if (score >= 70) {
    run('UPDATE users SET verified = ? WHERE id = ?', JSON.stringify([...new Set([...JSON.parse(req.user.verified), skill])]), req.user.id);
    run('DELETE FROM quiz_attempts WHERE user_id = ? AND skill = ?', req.user.id, skill);
  } else {
    run('UPDATE quiz_attempts SET started_at = NULL, failed_at = ? WHERE user_id = ? AND skill = ?', Date.now(), req.user.id, skill);
  }
  res.json({ score, correct });
});

// In production the API also serves the built front end
const dist = fileURLToPath(new URL('../../dist/', import.meta.url));
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get(/^\/(?!api\/).*/, (req, res) => res.sendFile(path.join(dist, 'index.html')));
}

app.use((err, req, res, next) => {
  if (!err.status) console.error(err);
  res.status(err.status || 500).json({ error: err.status ? err.message : 'Internal Server Error' });
});

const port = process.env.PORT || 4000;
const host = process.env.HOST || (process.env.RENDER ? '0.0.0.0' : '127.0.0.1');
app.listen(port, host, () => console.log(`SkillSwap on http://${host}:${port}`));
