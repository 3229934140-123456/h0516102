## 1. 架构设计

本项目采用前后端分离的全栈架构，前端使用 React 负责用户界面展示和交互，后端使用 Express.js 提供 RESTful API 服务，数据存储使用 SQLite 轻量级数据库。

```mermaid
graph TD
    subgraph "前端层"
        A["React 应用"]
        B["Zustand 状态管理"]
        C["React Router 路由"]
        D["Tailwind CSS 样式"]
    end
    
    subgraph "后端服务层"
        E["Express.js API 服务"]
        F["辩论管理模块"]
        G["用户管理模块"]
        H["观点管理模块"]
        I["标签管理模块"]
    end
    
    subgraph "数据层"
        J["SQLite 数据库"]
        K["辩论表"]
        L["用户表"]
        M["观点表"]
        N["标签表"]
    end
    
    subgraph "模拟数据"
        O["Mock 数据生成器"]
        P["初始数据种子"]
    end
    
    A -->|HTTP 请求| E
    B --> A
    C --> A
    D --> A
    E --> F
    E --> G
    E --> H
    E --> I
    F --> J
    G --> J
    H --> J
    I --> J
    J --> K
    J --> L
    J --> M
    J --> N
    O --> P
    P --> J
```

## 2. 技术描述

- **前端**：React@18 + TypeScript + Vite
  - 状态管理：Zustand
  - 路由：React Router DOM@6
  - 样式：Tailwind CSS@3
  - 图标：Lucide React
  - HTTP 客户端：Axios
- **初始化工具**：vite-init
- **后端**：Express@4 + TypeScript
  - 中间件：CORS、Morgan、Express JSON
- **数据库**：SQLite + better-sqlite3
  - 数据库迁移：使用 SQL 脚本手动管理
- **开发工具**：
  - concurrently：前后端并行开发
  - ts-node：后端 TypeScript 执行
  - nodemon：后端热重载

## 3. 路由定义

### 前端路由

| 路由 | 页面组件 | 用途 |
|------|----------|------|
| `/` | HomePage | 首页，展示热门辩论、标签推荐、关注推送 |
| `/debate/create` | CreateDebatePage | 发起新辩论 |
| `/debate/:id` | DebateDetailPage | 辩题详情页，核心辩论交互 |
| `/archive` | ArchivePage | 历史辩论归档，搜索浏览 |
| `/profile` | ProfilePage | 个人中心，关注标签、参与记录 |
| `*` | NotFoundPage | 404 页面 |

### 后端 API 路由

| 方法 | 路由 | 用途 |
|------|------|------|
| GET | `/api/debates` | 获取辩论列表（支持筛选、分页） |
| GET | `/api/debates/:id` | 获取单个辩论详情 |
| POST | `/api/debates` | 创建新辩论 |
| POST | `/api/debates/:id/join` | 加入辩论（选择阵营） |
| GET | `/api/debates/:id/opinions` | 获取辩论的观点树 |
| POST | `/api/debates/:id/opinions` | 发表观点 |
| POST | `/api/opinions/:id/like` | 点赞观点 |
| POST | `/api/opinions/:id/reply` | 引用反驳观点 |
| GET | `/api/tags` | 获取热门标签列表 |
| POST | `/api/users/:id/tags` | 用户关注标签 |
| DELETE | `/api/users/:id/tags/:tagId` | 用户取消关注标签 |
| GET | `/api/users/:id/following-tags` | 获取用户关注的标签 |
| POST | `/api/debates/:id/invite` | 生成邀请链接 |
| GET | `/api/debates/search` | 搜索历史辩论 |

## 4. API 定义

### TypeScript 类型定义

```typescript
// 用户类型
interface User {
  id: number;
  name: string;
  avatar: string;
  email: string;
  createdAt: string;
}

// 标签类型
interface Tag {
  id: number;
  name: string;
  color: string;
  debateCount: number;
}

// 辩论类型
type DebateStatus = 'active' | 'ended';
type DebateSide = 'pro' | 'con';

interface Debate {
  id: number;
  title: string;
  proPosition: string;
  conPosition: string;
  creatorId: number;
  creator: User;
  tags: Tag[];
  status: DebateStatus;
  duration: number; // 分钟
  startTime: string;
  endTime: string;
  proSupportCount: number;
  conSupportCount: number;
  winner: DebateSide | null;
  createdAt: string;
}

// 观点类型
interface Opinion {
  id: number;
  debateId: number;
  userId: number;
  user: User;
  side: DebateSide;
  content: string;
  likeCount: number;
  isHighlight: boolean;
  parentId: number | null;
  referencedOpinionId: number | null;
  referencedOpinion: Opinion | null;
  children: Opinion[];
  createdAt: string;
}

// 用户辩论参与记录
interface UserDebateParticipation {
  userId: number;
  debateId: number;
  side: DebateSide;
  joinedAt: string;
}

// 邀请记录
interface Invitation {
  id: string;
  debateId: number;
  inviterId: number;
  targetSide: DebateSide;
  createdAt: string;
  expiresAt: string;
}

// API 响应类型
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// 分页参数
interface PaginationParams {
  page?: number;
  pageSize?: number;
}

// 辩论筛选参数
interface DebateFilterParams extends PaginationParams {
  tagId?: number;
  status?: DebateStatus;
  keyword?: string;
  sortBy?: 'newest' | 'popular' | 'ending';
}
```

### 请求/响应示例

#### 创建辩论请求
```typescript
// POST /api/debates
interface CreateDebateRequest {
  title: string;
  proPosition: string;
  conPosition: string;
  tagIds: number[];
  duration: number;
}

// 响应
interface CreateDebateResponse extends Debate {}
```

#### 发表观点请求
```typescript
// POST /api/debates/:id/opinions
interface CreateOpinionRequest {
  userId: number;
  side: DebateSide;
  content: string;
  parentId?: number;
  referencedOpinionId?: number;
}

// 响应
interface CreateOpinionResponse extends Opinion {}
```

## 5. 服务器架构图

```mermaid
graph TD
    A["客户端请求"] --> B["Express 服务器"]
    
    subgraph "中间件层"
        C["CORS 跨域处理"]
        D["JSON 解析"]
        E["Morgan 日志"]
        F["错误处理"]
    end
    
    B --> C
    C --> D
    D --> E
    
    subgraph "路由层"
        G["/api/debates 辩论路由"]
        H["/api/opinions 观点路由"]
        I["/api/tags 标签路由"]
        J["/api/users 用户路由"]
    end
    
    E --> G
    E --> H
    E --> I
    E --> J
    
    subgraph "控制器层"
        K["DebateController"]
        L["OpinionController"]
        M["TagController"]
        N["UserController"]
    end
    
    G --> K
    H --> L
    I --> M
    J --> N
    
    subgraph "服务层"
        O["DebateService"]
        P["OpinionService"]
        Q["TagService"]
        R["UserService"]
        S["DebateTimerService"]
    end
    
    K --> O
    L --> P
    M --> Q
    N --> R
    O --> S
    
    subgraph "数据访问层"
        T["DebateRepository"]
        U["OpinionRepository"]
        V["TagRepository"]
        W["UserRepository"]
    end
    
    O --> T
    P --> U
    Q --> V
    R --> W
    S --> T
    
    subgraph "数据库"
        X["SQLite Database"]
    end
    
    T --> X
    U --> X
    V --> X
    W --> X
```

## 6. 数据模型

### 6.1 数据模型定义 (ER 图)

```mermaid
erDiagram
    USER ||--o{ DEBATE : creates
    USER ||--o{ OPINION : posts
    USER ||--o{ USER_DEBATE_PARTICIPATION : joins
    USER }o--o{ TAG : follows
    DEBATE ||--o{ OPINION : has
    DEBATE }o--o{ TAG : tagged_with
    DEBATE ||--o{ USER_DEBATE_PARTICIPATION : has
    OPINION ||--o{ OPINION : has_children
    OPINION ||--o| OPINION : references
    OPINION ||--o{ OPINION_LIKE : liked_by
    USER ||--o{ OPINION_LIKE : likes
    DEBATE ||--o{ INVITATION : has
    USER ||--o{ INVITATION : creates

    USER {
        INTEGER id PK
        VARCHAR name
        VARCHAR avatar
        VARCHAR email
        DATETIME created_at
    }

    DEBATE {
        INTEGER id PK
        VARCHAR title
        TEXT pro_position
        TEXT con_position
        INTEGER creator_id FK
        VARCHAR status
        INTEGER duration
        DATETIME start_time
        DATETIME end_time
        INTEGER pro_support_count
        INTEGER con_support_count
        VARCHAR winner
        DATETIME created_at
    }

    OPINION {
        INTEGER id PK
        INTEGER debate_id FK
        INTEGER user_id FK
        VARCHAR side
        TEXT content
        INTEGER like_count
        BOOLEAN is_highlight
        INTEGER parent_id FK
        INTEGER referenced_opinion_id FK
        DATETIME created_at
    }

    TAG {
        INTEGER id PK
        VARCHAR name
        VARCHAR color
        INTEGER debate_count
    }

    USER_DEBATE_PARTICIPATION {
        INTEGER user_id FK
        INTEGER debate_id FK
        VARCHAR side
        DATETIME joined_at
    }

    USER_TAG_FOLLOW {
        INTEGER user_id FK
        INTEGER tag_id FK
        DATETIME created_at
    }

    DEBATE_TAG {
        INTEGER debate_id FK
        INTEGER tag_id FK
    }

    OPINION_LIKE {
        INTEGER opinion_id FK
        INTEGER user_id FK
        DATETIME created_at
    }

    INVITATION {
        VARCHAR id PK
        INTEGER debate_id FK
        INTEGER inviter_id FK
        VARCHAR target_side
        DATETIME created_at
        DATETIME expires_at
    }
```

### 6.2 数据定义语言 (DDL)

```sql
-- 用户表
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(100) NOT NULL,
    avatar VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 标签表
CREATE TABLE IF NOT EXISTS tags (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(50) UNIQUE NOT NULL,
    color VARCHAR(7) NOT NULL,
    debate_count INTEGER DEFAULT 0
);

-- 辩论表
CREATE TABLE IF NOT EXISTS debates (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title VARCHAR(255) NOT NULL,
    pro_position TEXT NOT NULL,
    con_position TEXT NOT NULL,
    creator_id INTEGER NOT NULL,
    status VARCHAR(20) DEFAULT 'active',
    duration INTEGER NOT NULL,
    start_time DATETIME NOT NULL,
    end_time DATETIME NOT NULL,
    pro_support_count INTEGER DEFAULT 0,
    con_support_count INTEGER DEFAULT 0,
    winner VARCHAR(20),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (creator_id) REFERENCES users(id)
);

-- 观点表 (自关联实现树状结构)
CREATE TABLE IF NOT EXISTS opinions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    debate_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    side VARCHAR(10) NOT NULL,
    content TEXT NOT NULL,
    like_count INTEGER DEFAULT 0,
    is_highlight BOOLEAN DEFAULT 0,
    parent_id INTEGER,
    referenced_opinion_id INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (debate_id) REFERENCES debates(id),
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (parent_id) REFERENCES opinions(id),
    FOREIGN KEY (referenced_opinion_id) REFERENCES opinions(id)
);

-- 用户辩论参与表
CREATE TABLE IF NOT EXISTS user_debate_participation (
    user_id INTEGER NOT NULL,
    debate_id INTEGER NOT NULL,
    side VARCHAR(10) NOT NULL,
    joined_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, debate_id),
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (debate_id) REFERENCES debates(id)
);

-- 用户标签关注表
CREATE TABLE IF NOT EXISTS user_tag_follow (
    user_id INTEGER NOT NULL,
    tag_id INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, tag_id),
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (tag_id) REFERENCES tags(id)
);

-- 辩论标签关联表
CREATE TABLE IF NOT EXISTS debate_tag (
    debate_id INTEGER NOT NULL,
    tag_id INTEGER NOT NULL,
    PRIMARY KEY (debate_id, tag_id),
    FOREIGN KEY (debate_id) REFERENCES debates(id),
    FOREIGN KEY (tag_id) REFERENCES tags(id)
);

-- 观点点赞表
CREATE TABLE IF NOT EXISTS opinion_likes (
    opinion_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (opinion_id, user_id),
    FOREIGN KEY (opinion_id) REFERENCES opinions(id),
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- 邀请表
CREATE TABLE IF NOT EXISTS invitations (
    id VARCHAR(36) PRIMARY KEY,
    debate_id INTEGER NOT NULL,
    inviter_id INTEGER NOT NULL,
    target_side VARCHAR(10) NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    expires_at DATETIME NOT NULL,
    FOREIGN KEY (debate_id) REFERENCES debates(id),
    FOREIGN KEY (inviter_id) REFERENCES users(id)
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_debates_status ON debates(status);
CREATE INDEX IF NOT EXISTS idx_debates_end_time ON debates(end_time);
CREATE INDEX IF NOT EXISTS idx_opinions_debate_id ON opinions(debate_id);
CREATE INDEX IF NOT EXISTS idx_opinions_parent_id ON opinions(parent_id);
CREATE INDEX IF NOT EXISTS idx_opinions_like_count ON opinions(like_count DESC);
```

### 6.3 初始数据种子

```sql
-- 初始用户数据
INSERT INTO users (name, avatar, email) VALUES
('思辨者小明', 'https://api.dicebear.com/7.x/avataaars/svg?seed=1', 'xiaoming@example.com'),
('理性观察者', 'https://api.dicebear.com/7.x/avataaars/svg?seed=2', 'observer@example.com'),
('辩论爱好者', 'https://api.dicebear.com/7.x/avataaars/svg?seed=3', 'debater@example.com'),
('中立派', 'https://api.dicebear.com/7.x/avataaars/svg?seed=4', 'neutral@example.com'),
('逻辑控', 'https://api.dicebear.com/7.x/avataaars/svg?seed=5', 'logic@example.com');

-- 初始标签数据
INSERT INTO tags (name, color, debate_count) VALUES
('科技', '#FF6B35', 5),
('社会', '#1E40AF', 4),
('经济', '#10B981', 3),
('教育', '#8B5CF6', 3),
('环境', '#059669', 2),
('职场', '#DC2626', 4),
('生活方式', '#DB2777', 2),
('伦理', '#0891B2', 2);

-- 初始辩论数据
INSERT INTO debates (title, pro_position, con_position, creator_id, status, duration, start_time, end_time, pro_support_count, con_support_count, winner) VALUES
('远程工作对生产力是利是弊', '远程工作提升了工作效率，减少通勤时间，员工更有自主性', '远程工作削弱团队协作，沟通成本增加，工作与生活边界模糊', 1, 'active', 1440, DATETIME('now'), DATETIME('now', '+24 hours'), 156, 123, NULL),
('人工智能是否会取代人类工作', 'AI将替代大量重复性工作，提高生产效率，推动产业升级', 'AI更多是辅助工具，会创造新的工作岗位，人类创造力不可替代', 2, 'active', 2880, DATETIME('now', '-12 hours'), DATETIME('now', '+36 hours'), 234, 312, NULL),
('大学生是否应该创业', '大学创业能积累实战经验，培养创新能力，即使失败也是宝贵财富', '大学生缺乏社会经验和资源，应先专注学业，创业失败成本太高', 3, 'ended', 720, DATETIME('now', '-48 hours'), DATETIME('now', '-36 hours'), 189, 167, 'pro'),
('是否应该全面推广无人驾驶汽车', '无人驾驶能减少交通事故，提高交通效率，解放驾驶员时间', '无人驾驶技术尚未成熟，存在安全隐患，可能导致大量司机失业', 4, 'active', 4320, DATETIME('now', '-6 hours'), DATETIME('now', '+66 hours'), 89, 145, NULL),
('是否应该限制未成年人使用智能手机', '限制使用能保护视力，防止沉迷网络，让孩子专注学习和户外活动', '智能手机是重要的学习工具，合理引导比强制限制更有效', 5, 'ended', 1440, DATETIME('now', '-72 hours'), DATETIME('now', '-48 hours'), 278, 245, 'pro');

-- 辩论标签关联
INSERT INTO debate_tag (debate_id, tag_id) VALUES
(1, 6), (1, 7),
(2, 1), (2, 6),
(3, 4), (3, 6),
(4, 1), (4, 2),
(5, 4), (5, 7);

-- 初始观点数据
INSERT INTO opinions (debate_id, user_id, side, content, like_count, is_highlight, parent_id, referenced_opinion_id) VALUES
-- 辩论1的观点
(1, 2, 'pro', '作为远程工作两年的人，我每天节省了2小时通勤时间，这些时间可以用来运动和陪家人，工作效率反而提高了30%。因为没有办公室的各种干扰，我能更专注地完成深度工作。', 67, 1, NULL, NULL),
(1, 3, 'con', '我不同意。我们团队自从远程办公后，项目进度明显变慢。以前在办公室遇到问题，转过身就能问同事，现在要等好几个小时才能收到回复。而且很多创意火花都是在茶水间闲聊时产生的，现在这些都没有了。', 54, 1, NULL, NULL),
(1, 4, 'pro', '引用楼上观点："项目进度明显变慢"——这可能是管理方式的问题，不是远程工作本身的问题。我们公司采用异步沟通+每周三次同步会议的模式，效率反而比在办公室更高。关键是要建立适合远程的工作流程。', 45, 0, NULL, 2),
(1, 5, 'con', '远程工作最大的问题是心理健康。长时间独处，缺少社交互动，很多同事都出现了不同程度的焦虑和抑郁。工作和生活的边界消失，导致随时都在工作，反而更容易 burnout。', 38, 0, NULL, NULL),
(1, 2, 'pro', '回复楼上关于心理健康的观点：确实存在这个问题，但公司可以通过定期线上团建、虚拟下午茶、鼓励员工设定工作时间边界等方式来缓解。这是一个可以解决的问题，不是远程工作的固有缺陷。', 32, 0, NULL, 4),

-- 辩论2的观点
(2, 1, 'pro', '历史已经证明，每次技术革命都会淘汰旧工作，创造新工作。工业革命淘汰了大量手工业者，但创造了工厂工人、工程师等新职业。AI革命也一样，我们需要做的是教育体系改革，让人们适应新的工作形态。', 89, 1, NULL, NULL),
(2, 4, 'con', '这次不一样。以前的技术革命替代的是人类的体力，这次AI要替代的是人类的脑力。从法律文书写作到医学诊断，从编程到艺术创作，AI正在渗透各个领域。留给人类的"不可替代"的工作还有多少？', 112, 1, NULL, NULL),
(2, 5, 'pro', '引用楼上："AI要替代的是人类的脑力"——我认为AI替代的是"机械性的脑力劳动"，而不是创造性的脑力劳动。AI可以写代码，但不能定义产品；AI可以画画，但不能创造新的艺术风格。真正的创造力仍然是人类的专利。', 76, 0, NULL, 7),

-- 辩论3的观点（已结束，正方获胜）
(3, 1, 'pro', '大学期间创业最大的收获不是成功，而是失败。我大二时创业做校园电商，亏了两万块，但这段经历让我学会了如何与人沟通、如何管理预算、如何面对挫折。这些都是书本上学不到的，对我后来找工作帮助极大。', 89, 1, NULL, NULL),
(3, 2, 'con', '但你有没有想过机会成本？用这两年时间，你本可以好好学习专业知识，争取保研，或者深入研究一个领域。创业失败的两万块和两年时间，对于普通家庭的孩子来说，可能是改变命运的代价。', 78, 1, NULL, NULL);

-- 点赞记录
INSERT INTO opinion_likes (opinion_id, user_id) VALUES
(1, 3), (1, 4), (1, 5),
(2, 1), (2, 5),
(3, 1), (3, 2),
(6, 2), (6, 3), (6, 5),
(7, 1), (7, 3),
(10, 2), (10, 4), (10, 5),
(11, 1), (11, 3);

-- 用户标签关注
INSERT INTO user_tag_follow (user_id, tag_id) VALUES
(1, 1), (1, 6), (1, 4),
(2, 2), (2, 3),
(3, 1), (3, 6), (3, 7),
(4, 4), (4, 8),
(5, 1), (5, 3), (5, 8);

-- 用户辩论参与
INSERT INTO user_debate_participation (user_id, debate_id, side) VALUES
(2, 1, 'pro'),
(3, 1, 'con'),
(4, 1, 'pro'),
(5, 1, 'con'),
(1, 2, 'pro'),
(4, 2, 'con'),
(5, 2, 'pro'),
(1, 3, 'pro'),
(2, 3, 'con'),
(4, 4, 'con'),
(5, 4, 'pro'),
(1, 5, 'pro'),
(2, 5, 'con');
```
