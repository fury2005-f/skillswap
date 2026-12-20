// Sample activity so both views have something to show. Runs once (also on an existing database).
export function seedDemo({ get, run, hash, randomPassword }) {
  if (get('SELECT 1 FROM users WHERE email = ?', 'priya@demo.local')) return;
  const demo = get('SELECT id FROM users WHERE email = ?', 'demo@skillswap.test').id;
  const id = {};
  for (const [key, name, skills, verified] of [
    ['priya', 'Priya Sharma', ['SQL', 'Python', 'Data Science'], ['SQL', 'Python', 'Data Science']],
    ['arjun', 'Arjun Rao', ['Node.js', 'TypeScript', 'Git'], ['Node.js', 'TypeScript', 'Git']],
    ['neha', 'Neha Iyer', ['CSS', 'React'], ['CSS', 'React']],
    ['ravi', 'Ravi Kumar', ['DevOps', 'Git'], ['DevOps']],
  ]) {
    id[key] = run('INSERT INTO users (name,email,password,skills,verified) VALUES (?,?,?,?,?)',
      name, key + '@demo.local', hash(randomPassword()), JSON.stringify(skills), JSON.stringify(verified)).lastInsertRowid;
  }
  const post = (user, description, tags, points, status = 'open') =>
    run('INSERT INTO posts (user_id,description,tags,points,status) VALUES (?,?,?,?,?)', user, description, JSON.stringify(tags), points, status).lastInsertRowid;
  const session = (learner, mentor, description, tags, points, status, rating = null, comment = null) => {
    const postId = post(learner, description, tags, points, status === 'completed' ? 'completed' : 'accepted');
    run('INSERT INTO sessions (post_id,mentor_id,status,rating,comment) VALUES (?,?,?,?,?)', postId, mentor, status, rating, comment);
    if (status === 'completed') {
      run('UPDATE users SET points = points - ? WHERE id = ?', points, learner);
      run('UPDATE users SET points = points + ? WHERE id = ?', points, mentor);
    }
  };

  // Demo account as mentor
  session(id.priya, demo, 'Walk me through React context versus prop drilling.', ['React'], 120, 'completed', 5, 'Very clear examples.');
  session(id.arjun, demo, 'Why does my closure keep the old value inside setTimeout?', ['JavaScript'], 90, 'completed', 4, 'Helpful session.');
  session(id.neha, demo, 'Help splitting a large React component into hooks.', ['React', 'JavaScript'], 160, 'active');
  // Demo account as learner
  session(demo, id.priya, 'Window functions for a running sales total.', ['SQL'], 110, 'completed');
  session(demo, id.arjun, 'Typing a generic fetch helper.', ['TypeScript'], 100, 'completed', 5, 'Exactly what I needed.');
  session(demo, id.neha, 'Centre a responsive dashboard layout with CSS grid.', ['CSS'], 70, 'active');
  post(demo, 'Review my first GitHub Actions workflow.', ['DevOps'], 130);
  // Open requests for the mentor desk: some the demo mentor can take, some locked
  post(id.priya, 'My useEffect runs twice and duplicates API calls.', ['React'], 100);
  post(id.arjun, 'Explain promises and async/await with error handling.', ['JavaScript'], 80);
  post(id.neha, 'Refactor a todo app to use useReducer.', ['React', 'JavaScript'], 140);
  post(id.ravi, 'Stream a large CSV upload in Express.', ['Node.js'], 180);
  post(id.ravi, 'Clean messy dates with pandas.', ['Python'], 90);
}
