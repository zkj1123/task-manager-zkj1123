const express = require('express');
const { createClient } = require('@supabase/supabase-js');
const path = require('path');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

// ============ Supabase 密钥 ============
// 优先读环境变量（Vercel 部署时在 Environment Variables 里填 SUPABASE_URL / SUPABASE_ANON_KEY）；
// 本地跑不通时，也可以直接把下面两个占位字符串换成你自己的密钥。
const SUPABASE_URL = process.env.SUPABASE_URL || '';
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || '';

// 只有两项密钥都填了才创建客户端；没填时页面仍能打开，接口返回友好提示
const supabase = SUPABASE_URL && SUPABASE_ANON_KEY
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

function requireSupabase(req, res, next) {
  if (!supabase) {
    return res.status(503).json({ error: '还没配置 Supabase 密钥，请按操作指南填写 SUPABASE_URL 和 SUPABASE_ANON_KEY' });
  }
  next();
}

// ---------- 获取任务（按创建时间倒序） ----------
app.get('/api/tasks', requireSupabase, async (req, res) => {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// ---------- 添加任务 ----------
app.post('/api/tasks', requireSupabase, async (req, res) => {
  const { title, priority } = req.body;
  if (!title || !title.trim()) {
    return res.status(400).json({ error: '任务标题不能为空' });
  }
  const { data, error } = await supabase
    .from('tasks')
    .insert({ title: title.trim(), priority: priority || '中' })
    .select();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data[0]);
});

// ---------- 切换完成 / 未完成 ----------
app.put('/api/tasks/:id', requireSupabase, async (req, res) => {
  const { id } = req.params;
  const { completed } = req.body;
  const { data, error } = await supabase
    .from('tasks')
    .update({ completed })
    .eq('id', id)
    .select();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data[0]);
});

// ---------- 删除任务 ----------
app.delete('/api/tasks/:id', requireSupabase, async (req, res) => {
  const { id } = req.params;
  const { error } = await supabase
    .from('tasks')
    .delete()
    .eq('id', id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ ok: true });
});

// 本地运行时监听端口；部署到 Vercel 时由平台接管
if (require.main === module) {
  const port = process.env.PORT || 3000;
  app.listen(port, () => {
    console.log(`任务系统已启动：http://localhost:${port}`);
  });
}

module.exports = app;
