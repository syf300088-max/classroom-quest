# 课堂知识通关游戏

一个基于 Next.js、TypeScript、Tailwind CSS、Supabase 的课堂知识通关游戏 MVP。

## 功能范围

- 学生使用姓名和密码注册/登录，选择课程，进入关卡答题
- 每个关卡支持多道题，提交后展示正确率、正确答案和解析
- 关卡采用逐题通关模式，学生答对后进入下一题，答错会看到解析并继续尝试
- 学生完成记录保存到 Supabase
- 学生可提交课程反馈
- 教师可创建课程、创建关卡、添加题目
- 教师可查看学生完成情况和学生反馈
- 页面适配电脑和手机

## 项目结构

```text
app/
  auth/                         登录注册
  student/                      学生端
    courses/[courseId]/          课程关卡列表
    levels/[levelId]/            关卡答题
    feedback/                    学生反馈
  teacher/                      教师端
    courses/[courseId]/          课程管理
    levels/[levelId]/            题目管理
    progress/                    完成情况
    feedback/                    学生反馈
components/                     表单与答题组件
lib/
  supabase/                     Supabase 客户端
  auth.ts                       登录与角色校验
supabase/
  schema.sql                    数据库表、权限策略、注册触发器
```

## 数据库表设计

核心表在 `supabase/schema.sql`：

- `profiles`：用户资料与身份，角色为 `student` 或 `teacher`
- `courses`：课程，绑定教师
- `levels`：课程下的关卡
- `questions`：关卡题目，支持单选、多选、本地图片上传或图片链接
- `attempts`：学生提交记录，保存分数、正确数和答案明细
- `feedback`：学生反馈，可关联课程或关卡

SQL 中已经包含基础 RLS 权限：

- 登录用户可读取课程、关卡、题目
- 学生只能写入自己的答题记录和反馈
- 教师只能管理自己的课程内容
- 教师可查看自己课程下的完成记录和反馈

## 本地运行

1. 安装依赖

```bash
npm install
```

2. 创建 `.env.local`

```bash
cp .env.example .env.local
```

填入 Supabase 项目的：

```text
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
```

3. 在 Supabase SQL Editor 执行：

```text
supabase/schema.sql
```

如果你已经执行过旧版 `schema.sql`，请额外执行：

```text
supabase/migrations/002_question_images_multi_choice.sql
supabase/migrations/003_question_image_storage.sql
supabase/migrations/004_attempt_once_per_level.sql
supabase/migrations/005_level_rank_stats.sql
```

如果使用当前 MVP 的“姓名 + 密码”登录方式，请在 Supabase Authentication 设置中关闭邮箱确认，否则内部生成的登录邮箱无法接收验证邮件。

## 教师账号授权

公开注册默认只会创建学生账号。教师端依赖 `profiles.role = 'teacher'` 才能进入。

创建你的教师账号：

1. 先在网页上用你的姓名和密码注册一次
2. 打开 Supabase 的 Table Editor
3. 进入 `profiles` 表
4. 找到你的姓名那一行
5. 把 `role` 从 `student` 改成 `teacher`

之后只有这类被手动授权为 `teacher` 的账号才能进入教师端；普通学生访问教师端会被自动带回学生端。

4. 启动项目

```bash
npm run dev
```

默认访问：

```text
http://localhost:3000
```

## Vercel 部署

1. 将项目推送到 GitHub
2. 在 Vercel 导入仓库
3. 添加环境变量：

```text
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
```

4. 部署即可

## MVP 后续建议

- 增加批量导入题目和图片
- 增加课程邀请码，限制学生可见课程范围
- 增加排行榜、徽章或班级维度
