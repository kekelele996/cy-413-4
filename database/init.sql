CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  nickname VARCHAR(100) NOT NULL,
  avatar VARCHAR(500),
  birth_date DATE,
  gender VARCHAR(32),
  role VARCHAR(32) NOT NULL DEFAULT 'member',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS moods (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  mood_level INTEGER NOT NULL CHECK (mood_level BETWEEN 1 AND 10),
  mood_tags TEXT[] NOT NULL DEFAULT '{}',
  note TEXT,
  record_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS assessments (
  id SERIAL PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  category VARCHAR(32) NOT NULL,
  questions JSONB NOT NULL,
  scoring_rule JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_assessments (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  assessment_id INTEGER NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
  answers JSONB NOT NULL,
  score INTEGER NOT NULL,
  result_level VARCHAR(64) NOT NULL,
  suggestion TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS journals (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(200) NOT NULL,
  content TEXT NOT NULL,
  mood_level INTEGER NOT NULL CHECK (mood_level BETWEEN 1 AND 10),
  weather VARCHAR(64),
  is_private BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO users (email, password_hash, nickname, avatar, birth_date, gender, role)
VALUES (
  'demo@mindgarden.example.com',
  '$2b$12$KI.8UcWsVDHyuP77cQwJjuggXpY25wHfWLM12wQLD7Xq8F/Hv2FJC',
  'MindGarden Demo',
  'https://api.dicebear.com/7.x/thumbs/svg?seed=mindgarden',
  '1995-06-15',
  'other',
  'admin'
)
ON CONFLICT (email) DO NOTHING;

INSERT INTO assessments (title, description, category, questions, scoring_rule)
VALUES
  (
    '7 日焦虑自查',
    '用 5 个问题快速感知最近一周的焦虑压力水平。',
    'anxiety',
    '[{"id":"q1","text":"最近一周我难以停止担心。"},{"id":"q2","text":"我经常感觉坐立不安。"},{"id":"q3","text":"睡前仍反复思考未完成事项。"},{"id":"q4","text":"我容易被小事惊扰。"},{"id":"q5","text":"我感觉身体紧绷。"}]',
    '{"low":{"max":8,"text":"低焦虑，继续保持稳定节律。"},"medium":{"max":15,"text":"中等焦虑，建议安排放松训练。"},"high":{"max":25,"text":"高焦虑，建议联系专业支持。"}}'
  ),
  (
    '睡眠恢复指数',
    '记录入睡、夜醒和晨间精力，评估睡眠恢复状况。',
    'sleep',
    '[{"id":"q1","text":"我能在 30 分钟内入睡。"},{"id":"q2","text":"夜间醒来后容易再次入睡。"},{"id":"q3","text":"醒来时感觉身体恢复。"},{"id":"q4","text":"白天不需要过量咖啡因支撑。"}]',
    '{"low":{"max":7,"text":"睡眠恢复不足，先降低睡前刺激。"},"medium":{"max":12,"text":"睡眠一般，可尝试固定起床时间。"},"high":{"max":20,"text":"睡眠恢复良好，保持节律。"}}'
  )
ON CONFLICT DO NOTHING;

INSERT INTO moods (user_id, mood_level, mood_tags, note, record_date)
SELECT id, 7, ARRAY['calm', 'happy'], '晨间冥想后状态稳定。', CURRENT_DATE - INTERVAL '6 day' FROM users WHERE email = 'demo@mindgarden.example.com'
UNION ALL
SELECT id, 5, ARRAY['tired'], '连续会议后有些疲惫。', CURRENT_DATE - INTERVAL '5 day' FROM users WHERE email = 'demo@mindgarden.example.com'
UNION ALL
SELECT id, 6, ARRAY['calm'], '晚饭后散步，情绪恢复。', CURRENT_DATE - INTERVAL '4 day' FROM users WHERE email = 'demo@mindgarden.example.com'
UNION ALL
SELECT id, 4, ARRAY['anxious'], '临近截止日期，担心进度。', CURRENT_DATE - INTERVAL '3 day' FROM users WHERE email = 'demo@mindgarden.example.com'
UNION ALL
SELECT id, 8, ARRAY['happy'], '完成了重要任务。', CURRENT_DATE - INTERVAL '2 day' FROM users WHERE email = 'demo@mindgarden.example.com'
UNION ALL
SELECT id, 6, ARRAY['calm', 'tired'], '整体平稳，需要早点休息。', CURRENT_DATE - INTERVAL '1 day' FROM users WHERE email = 'demo@mindgarden.example.com'
UNION ALL
SELECT id, 7, ARRAY['happy', 'calm'], '今天想继续保持呼吸练习。', CURRENT_DATE FROM users WHERE email = 'demo@mindgarden.example.com';

INSERT INTO journals (user_id, title, content, mood_level, weather, is_private)
SELECT id, '开始整理心情花园', '今天把近期压力写下来后，发现真正困扰我的其实是任务顺序，而不是任务数量。', 7, 'cloudy', true
FROM users WHERE email = 'demo@mindgarden.example.com'
UNION ALL
SELECT id, '一次十分钟冥想', '十分钟并没有改变所有事情，但它给了我一个暂停点。', 8, 'sunny', true
FROM users WHERE email = 'demo@mindgarden.example.com';

CREATE TABLE IF NOT EXISTS resources (
  id SERIAL PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  type VARCHAR(32) NOT NULL,
  content TEXT NOT NULL,
  cover_url VARCHAR(500),
  duration INTEGER,
  mood_tags TEXT[] NOT NULL DEFAULT '{}',
  suitable_mood_level_min INTEGER NOT NULL DEFAULT 1,
  suitable_mood_level_max INTEGER NOT NULL DEFAULT 10,
  assessment_categories TEXT[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO resources (title, description, type, content, duration, mood_tags, suitable_mood_level_min, suitable_mood_level_max, assessment_categories)
VALUES
  (
    '当情绪低落时，试试这三件小事',
    '从最小的行动开始，让情绪慢慢回暖。',
    'article',
    '情绪低落时，我们常常觉得需要做"大事"来改变状态，但其实最小的行动才是最有力量的。

## 一、身体调节
### 1. 起床后喝一杯温水，感受水流经过喉咙的温度。这是在告诉身体：我在照顾你。
### 2. 走到窗边，看看天空或楼下的树。即使只有30秒，也能把思绪从内心的混乱中拉出来。
### 3. 写下三件今天完成的事，哪怕只是"按时起床"或"吃了早餐"。成就感不需要宏大，需要被看见。

## 二、思维转换
情绪不是敌人，它是信使。当低落出现时，它在说：有些需求没有被满足。
问问自己：
- 我现在最需要的是什么？
- 有什么是我可以放下的？
- 如果是朋友遇到这种情况，我会怎么对 ta 说？

## 三、允许自己
允许自己低落，允许自己不完美，允许自己慢慢来。
就像天气有晴天也有雨天，情绪也有它的节奏。

你不需要立刻好起来，你只需要在这一刻，照顾好自己。',
    NULL,
    ARRAY['calm'],
    1,
    4,
    ARRAY['depression', 'anxiety']
  ),
  (
    '焦虑时的4-7-8呼吸法',
    '用呼吸把神经系统平静下来。',
    'breathing',
    '4-7-8呼吸法是由韦尔医生发明的自然放松呼吸练习，可以帮助缓解焦虑、促进睡眠。

## 练习步骤
### 1. 用鼻子吸气，默数 4 秒
感受空气充满肺部
### 2. 屏住呼吸，默数 7 秒
感受气息在体内停留
### 3. 用嘴缓慢呼气，默数 8 秒
感受紧张随着呼气离开身体
### 4. 重复 ：重复以上步骤 4 次
让节奏自然

## 小提示
- 如果无法完成完整时长没关系，找到自己舒适的节奏
- 闭上眼睛效果更好
- 每天早晚各练习一次，效果更佳',
    5,
    ARRAY['calm'],
    1,
    10,
    ARRAY['anxiety', 'stress', 'sleep']
  ),
  (
    '身体扫描正念音频',
    '从头到脚，与身体重新连接。',
    'audio',
    '找一个安静的地方坐下或躺下，闭上眼睛。

让我们开始身体扫描练习。

首先，把注意力带到头顶。
感受头顶的感觉，可能是温暖的，可能是清凉的。
不需要改变什么，只是觉察。

慢慢移动到额头。
舒展额头的肌肉，让眉心放松。

眼睛周围的肌肉，放松。
脸颊，放松。
下巴，松开咬紧的牙关，放松。

肩膀，感受肩膀的紧张。
让肩膀自然下沉，放松。

手臂，从大臂，手肘，小臂，手腕，手指尖。
放松。

胸腔，感受呼吸时胸腔的起伏。
腹部，感受呼吸时腹部的起伏。

背部，感受背部与椅子或床的接触。
腰部，放松。

臀部，大腿，膝盖，小腿，脚踝，脚趾尖。
放松。

现在，感受整个身体。
从头顶到脚趾尖，
感受身体的存在。
深深地吸气，
缓缓地呼气。
当你准备好了，
慢慢睁开眼睛。',
    10,
    ARRAY['calm', 'tired'],
    1,
    10,
    ARRAY['anxiety', 'stress', 'sleep']
  ),
  (
    '疲惫时如何温柔地重启',
    '给疲惫的自己一份允许。',
    'article',
    '现代生活中，疲惫常常如影随形。
当你感到疲惫时，请记得：

## 一、先停下来
### 允许自己疲惫，这不是软弱，是诚实。

## 二、做一个能量盘点
什么在消耗你？
什么在滋养你？
把消耗的事情写下来，
看看哪些可以暂时放下。

## 三、微小的滋养
喝一杯喜欢的茶
听一首喜欢的歌
看窗外五分钟
抱抱自己

疲惫不是你的敌人，
它是身体在说：
我需要被看见。

照顾好自己，
是最重要的事。',
    NULL,
    ARRAY['calm'],
    1,
    5,
    ARRAY['stress', 'sleep']
  ),
  (
    '愤怒时的暂停练习',
    '在反应之前，先给自己6秒。',
    'breathing',
    '当愤怒来临时，我们常常被情绪裹挟，做出事后后悔的事。
这个练习帮助你在风暴中找到锚点。

## 练习步骤
### 1. 觉察
当你感到愤怒升起时，
在心里说：我现在很生气。
命名情绪，是掌控的开始。

### 2. 暂停
停下来，不要行动。
哪怕只有6秒。
6秒是情绪激素消散的时间。

### 3. 呼吸
做三次深呼吸。
吸气：感受空气进入身体
呼气：感受紧张离开身体

### 4. 选择
现在，你可以选择如何回应。
而不是被情绪推着走。

愤怒之下，
常常是受伤或恐惧。
看见它，
然后做出选择。',
    3,
    ARRAY['calm', 'angry'],
    1,
    10,
    ARRAY['stress']
  ),
  (
    '睡前放松引导',
    '为睡眠做准备的10分钟。',
    'audio',
    '躺在床上，
闭上眼睛。

让我们开始睡前放松。

感受身体与床的接触，
感受身体的重量，
被床稳稳地托住。

深深的吸气，
缓缓的呼气。

从头顶开始，
一点点放松。
额头，
眉毛，
眼睛，
脸颊，
下巴，
肩膀，
手臂，
双手，
胸腔，
腹部，
背部，
腰部，
臀部，
大腿，
小腿，
双脚。

整个身体，
越来越沉，
越来越放松。

想象你躺在一片柔软的草地上，
阳光温暖地照在身上，
微风轻轻拂过。
你很安全，
很放松。

就躺在这里，
休息。
深深地吸气，
缓缓地呼气。
困意慢慢涌上来，
你可以安心入睡了。',
    10,
    ARRAY['calm', 'tired'],
    1,
    10,
    ARRAY['sleep', 'anxiety', 'stress']
  ),
  (
    '写给正在焦虑的你',
    '焦虑是大脑在说：我在乎。',
    'article',
    '焦虑的感觉，
像是心里住了一个不停担忧的小人。

但你知道吗？
焦虑其实是大脑在说：
这件事对我很重要。

## 与焦虑共处的方法
### 1. 把担心写下来
当担心在脑海里打转，
把它写在纸上。
写下来的过程，
是从脑海移到纸上的过程。

### 2. 区分能控制的和不能控制的
哪些是你能做些什么的？
去做。
哪些是你不能控制的？
放下。

### 3. 回到当下
感受脚下的地面，
感受呼吸，
感受此刻。
你在这里，
此刻是安全的。

焦虑不会消失，
但你可以学会，
和它共处，
而不是被它淹没。',
    NULL,
    ARRAY['calm', 'anxious'],
    1,
    6,
    ARRAY['anxiety', 'stress']
  ),
  (
    '三分钟呼吸空间',
    '无论在哪里，都可以做的练习。',
    'breathing',
    '这个练习只需要三分钟，
适合在忙碌的间隙，
给自己一个暂停。

## 第一步：觉察
停下正在做的事，
觉察此刻的身体感觉，
觉察此刻的情绪，
不需要改变，
只是看见。

## 第二步：呼吸
把注意力带到呼吸上，
感受吸气，
感受呼气，
感受腹部的起伏，
呼吸，
呼吸。

## 第三步：扩展
把注意力从呼吸扩展到整个身体，
感受身体作为一个整体，
感受身体的存在，
然后，
继续你要做的事。

三分钟，
给自己一个，
回到自己的，
空间。',
    3,
    ARRAY['calm'],
    1,
    10,
    ARRAY['anxiety', 'stress', 'sleep']
  )
ON CONFLICT DO NOTHING;
