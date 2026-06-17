import { db } from './database.js';
import type { User, Tag, Debate, Opinion, UserDebateParticipation, OpinionLike } from '../../shared/types.js';

const now = new Date();

function addHours(date: Date, hours: number): string {
  return new Date(date.getTime() + hours * 60 * 60 * 1000).toISOString();
}

function addMinutes(date: Date, minutes: number): string {
  return new Date(date.getTime() + minutes * 60 * 1000).toISOString();
}

export function seedDatabase(): void {
  db.setAutoSave(false);

  const users: User[] = [
    { id: 1, name: '思辨者小明', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=1', email: 'xiaoming@example.com', createdAt: addHours(now, -720) },
    { id: 2, name: '理性观察者', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=2', email: 'observer@example.com', createdAt: addHours(now, -700) },
    { id: 3, name: '辩论爱好者', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=3', email: 'debater@example.com', createdAt: addHours(now, -680) },
    { id: 4, name: '中立派', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=4', email: 'neutral@example.com', createdAt: addHours(now, -660) },
    { id: 5, name: '逻辑控', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=5', email: 'logic@example.com', createdAt: addHours(now, -640) },
  ];

  const tags: Tag[] = [
    { id: 1, name: '科技', color: '#FF6B35', debateCount: 5 },
    { id: 2, name: '社会', color: '#1E40AF', debateCount: 4 },
    { id: 3, name: '经济', color: '#10B981', debateCount: 3 },
    { id: 4, name: '教育', color: '#8B5CF6', debateCount: 3 },
    { id: 5, name: '环境', color: '#059669', debateCount: 2 },
    { id: 6, name: '职场', color: '#DC2626', debateCount: 4 },
    { id: 7, name: '生活方式', color: '#DB2777', debateCount: 2 },
    { id: 8, name: '伦理', color: '#0891B2', debateCount: 2 },
  ];

  const debates: Debate[] = [
    {
      id: 1,
      title: '远程工作对生产力是利是弊',
      proPosition: '远程工作提升了工作效率，减少通勤时间，员工更有自主性',
      conPosition: '远程工作削弱团队协作，沟通成本增加，工作与生活边界模糊',
      creatorId: 1,
      creator: users[0],
      tags: [tags[5], tags[6]],
      status: 'active',
      duration: 1440,
      startTime: now.toISOString(),
      endTime: addHours(now, 24),
      proSupportCount: 156,
      conSupportCount: 123,
      winner: null,
      createdAt: addHours(now, -1),
    },
    {
      id: 2,
      title: '人工智能是否会取代人类工作',
      proPosition: 'AI将替代大量重复性工作，提高生产效率，推动产业升级',
      conPosition: 'AI更多是辅助工具，会创造新的工作岗位，人类创造力不可替代',
      creatorId: 2,
      creator: users[1],
      tags: [tags[0], tags[5]],
      status: 'active',
      duration: 2880,
      startTime: addHours(now, -12),
      endTime: addHours(now, 36),
      proSupportCount: 234,
      conSupportCount: 312,
      winner: null,
      createdAt: addHours(now, -13),
    },
    {
      id: 3,
      title: '大学生是否应该创业',
      proPosition: '大学创业能积累实战经验，培养创新能力，即使失败也是宝贵财富',
      conPosition: '大学生缺乏社会经验和资源，应先专注学业，创业失败成本太高',
      creatorId: 3,
      creator: users[2],
      tags: [tags[3], tags[5]],
      status: 'ended',
      duration: 720,
      startTime: addHours(now, -48),
      endTime: addHours(now, -36),
      proSupportCount: 189,
      conSupportCount: 167,
      winner: 'pro',
      createdAt: addHours(now, -49),
    },
    {
      id: 4,
      title: '是否应该全面推广无人驾驶汽车',
      proPosition: '无人驾驶能减少交通事故，提高交通效率，解放驾驶员时间',
      conPosition: '无人驾驶技术尚未成熟，存在安全隐患，可能导致大量司机失业',
      creatorId: 4,
      creator: users[3],
      tags: [tags[0], tags[1]],
      status: 'active',
      duration: 4320,
      startTime: addHours(now, -6),
      endTime: addHours(now, 66),
      proSupportCount: 89,
      conSupportCount: 145,
      winner: null,
      createdAt: addHours(now, -7),
    },
    {
      id: 5,
      title: '是否应该限制未成年人使用智能手机',
      proPosition: '限制使用能保护视力，防止沉迷网络，让孩子专注学习和户外活动',
      conPosition: '智能手机是重要的学习工具，合理引导比强制限制更有效',
      creatorId: 5,
      creator: users[4],
      tags: [tags[3], tags[6]],
      status: 'ended',
      duration: 1440,
      startTime: addHours(now, -72),
      endTime: addHours(now, -48),
      proSupportCount: 278,
      conSupportCount: 245,
      winner: 'pro',
      createdAt: addHours(now, -73),
    },
  ];

  const opinions: Opinion[] = [
    { id: 1, debateId: 1, userId: 2, user: users[1], side: 'pro', content: '作为远程工作两年的人，我每天节省了2小时通勤时间，这些时间可以用来运动和陪家人，工作效率反而提高了30%。因为没有办公室的各种干扰，我能更专注地完成深度工作。', likeCount: 67, isHighlight: true, parentId: null, referencedOpinionId: null, referencedOpinion: null, children: [], createdAt: addMinutes(now, -30) },
    { id: 2, debateId: 1, userId: 3, user: users[2], side: 'con', content: '我不同意。我们团队自从远程办公后，项目进度明显变慢。以前在办公室遇到问题，转过身就能问同事，现在要等好几个小时才能收到回复。而且很多创意火花都是在茶水间闲聊时产生的，现在这些都没有了。', likeCount: 54, isHighlight: true, parentId: null, referencedOpinionId: null, referencedOpinion: null, children: [], createdAt: addMinutes(now, -25) },
    { id: 3, debateId: 1, userId: 4, user: users[3], side: 'pro', content: '引用楼上观点："项目进度明显变慢"——这可能是管理方式的问题，不是远程工作本身的问题。我们公司采用异步沟通+每周三次同步会议的模式，效率反而比在办公室更高。关键是要建立适合远程的工作流程。', likeCount: 45, isHighlight: false, parentId: null, referencedOpinionId: 2, referencedOpinion: null, children: [], createdAt: addMinutes(now, -20) },
    { id: 4, debateId: 1, userId: 5, user: users[4], side: 'con', content: '远程工作最大的问题是心理健康。长时间独处，缺少社交互动，很多同事都出现了不同程度的焦虑和抑郁。工作和生活的边界消失，导致随时都在工作，反而更容易 burnout。', likeCount: 38, isHighlight: false, parentId: null, referencedOpinionId: null, referencedOpinion: null, children: [], createdAt: addMinutes(now, -15) },
    { id: 5, debateId: 1, userId: 2, user: users[1], side: 'pro', content: '回复楼上关于心理健康的观点：确实存在这个问题，但公司可以通过定期线上团建、虚拟下午茶、鼓励员工设定工作时间边界等方式来缓解。这是一个可以解决的问题，不是远程工作的固有缺陷。', likeCount: 32, isHighlight: false, parentId: null, referencedOpinionId: 4, referencedOpinion: null, children: [], createdAt: addMinutes(now, -10) },
    { id: 6, debateId: 2, userId: 1, user: users[0], side: 'pro', content: '历史已经证明，每次技术革命都会淘汰旧工作，创造新工作。工业革命淘汰了大量手工业者，但创造了工厂工人、工程师等新职业。AI革命也一样，我们需要做的是教育体系改革，让人们适应新的工作形态。', likeCount: 89, isHighlight: true, parentId: null, referencedOpinionId: null, referencedOpinion: null, children: [], createdAt: addHours(now, -8) },
    { id: 7, debateId: 2, userId: 4, user: users[3], side: 'con', content: '这次不一样。以前的技术革命替代的是人类的体力，这次AI要替代的是人类的脑力。从法律文书写作到医学诊断，从编程到艺术创作，AI正在渗透各个领域。留给人类的"不可替代"的工作还有多少？', likeCount: 112, isHighlight: true, parentId: null, referencedOpinionId: null, referencedOpinion: null, children: [], createdAt: addHours(now, -7) },
    { id: 8, debateId: 2, userId: 5, user: users[4], side: 'pro', content: '引用楼上："AI要替代的是人类的脑力"——我认为AI替代的是"机械性的脑力劳动"，而不是创造性的脑力劳动。AI可以写代码，但不能定义产品；AI可以画画，但不能创造新的艺术风格。真正的创造力仍然是人类的专利。', likeCount: 76, isHighlight: false, parentId: null, referencedOpinionId: 7, referencedOpinion: null, children: [], createdAt: addHours(now, -6) },
    { id: 9, debateId: 3, userId: 1, user: users[0], side: 'pro', content: '大学期间创业最大的收获不是成功，而是失败。我大二时创业做校园电商，亏了两万块，但这段经历让我学会了如何与人沟通、如何管理预算、如何面对挫折。这些都是书本上学不到的，对我后来找工作帮助极大。', likeCount: 89, isHighlight: true, parentId: null, referencedOpinionId: null, referencedOpinion: null, children: [], createdAt: addHours(now, -40) },
    { id: 10, debateId: 3, userId: 2, user: users[1], side: 'con', content: '但你有没有想过机会成本？用这两年时间，你本可以好好学习专业知识，争取保研，或者深入研究一个领域。创业失败的两万块和两年时间，对于普通家庭的孩子来说，可能是改变命运的代价。', likeCount: 78, isHighlight: true, parentId: null, referencedOpinionId: null, referencedOpinion: null, children: [], createdAt: addHours(now, -39) },
  ];

  const userDebateParticipation: UserDebateParticipation[] = [
    { userId: 2, debateId: 1, side: 'pro', joinedAt: addMinutes(now, -35) },
    { userId: 3, debateId: 1, side: 'con', joinedAt: addMinutes(now, -30) },
    { userId: 4, debateId: 1, side: 'pro', joinedAt: addMinutes(now, -25) },
    { userId: 5, debateId: 1, side: 'con', joinedAt: addMinutes(now, -20) },
    { userId: 1, debateId: 2, side: 'pro', joinedAt: addHours(now, -9) },
    { userId: 4, debateId: 2, side: 'con', joinedAt: addHours(now, -8) },
    { userId: 5, debateId: 2, side: 'pro', joinedAt: addHours(now, -7) },
    { userId: 1, debateId: 3, side: 'pro', joinedAt: addHours(now, -42) },
    { userId: 2, debateId: 3, side: 'con', joinedAt: addHours(now, -41) },
    { userId: 4, debateId: 4, side: 'con', joinedAt: addHours(now, -5) },
    { userId: 5, debateId: 4, side: 'pro', joinedAt: addHours(now, -4) },
    { userId: 1, debateId: 5, side: 'pro', joinedAt: addHours(now, -70) },
    { userId: 2, debateId: 5, side: 'con', joinedAt: addHours(now, -69) },
  ];

  const userTagFollow = [
    { userId: 1, tagId: 1, createdAt: addHours(now, -600) },
    { userId: 1, tagId: 6, createdAt: addHours(now, -590) },
    { userId: 1, tagId: 4, createdAt: addHours(now, -580) },
    { userId: 2, tagId: 2, createdAt: addHours(now, -550) },
    { userId: 2, tagId: 3, createdAt: addHours(now, -540) },
    { userId: 3, tagId: 1, createdAt: addHours(now, -500) },
    { userId: 3, tagId: 6, createdAt: addHours(now, -490) },
    { userId: 3, tagId: 7, createdAt: addHours(now, -480) },
    { userId: 4, tagId: 4, createdAt: addHours(now, -450) },
    { userId: 4, tagId: 8, createdAt: addHours(now, -440) },
    { userId: 5, tagId: 1, createdAt: addHours(now, -400) },
    { userId: 5, tagId: 3, createdAt: addHours(now, -390) },
    { userId: 5, tagId: 8, createdAt: addHours(now, -380) },
  ];

  const debateTag = [
    { debateId: 1, tagId: 6 },
    { debateId: 1, tagId: 7 },
    { debateId: 2, tagId: 1 },
    { debateId: 2, tagId: 6 },
    { debateId: 3, tagId: 4 },
    { debateId: 3, tagId: 6 },
    { debateId: 4, tagId: 1 },
    { debateId: 4, tagId: 2 },
    { debateId: 5, tagId: 4 },
    { debateId: 5, tagId: 7 },
  ];

  const opinionLikes: OpinionLike[] = [
    { opinionId: 1, userId: 3, createdAt: addMinutes(now, -28) },
    { opinionId: 1, userId: 4, createdAt: addMinutes(now, -27) },
    { opinionId: 1, userId: 5, createdAt: addMinutes(now, -26) },
    { opinionId: 2, userId: 1, createdAt: addMinutes(now, -23) },
    { opinionId: 2, userId: 5, createdAt: addMinutes(now, -22) },
    { opinionId: 3, userId: 1, createdAt: addMinutes(now, -18) },
    { opinionId: 3, userId: 2, createdAt: addMinutes(now, -17) },
    { opinionId: 6, userId: 2, createdAt: addHours(now, -7) },
    { opinionId: 6, userId: 3, createdAt: addHours(now, -6.5) },
    { opinionId: 6, userId: 5, createdAt: addHours(now, -6) },
    { opinionId: 7, userId: 1, createdAt: addHours(now, -6) },
    { opinionId: 7, userId: 3, createdAt: addHours(now, -5.5) },
    { opinionId: 9, userId: 2, createdAt: addHours(now, -38) },
    { opinionId: 9, userId: 4, createdAt: addHours(now, -37) },
    { opinionId: 9, userId: 5, createdAt: addHours(now, -36) },
    { opinionId: 10, userId: 1, createdAt: addHours(now, -38) },
    { opinionId: 10, userId: 3, createdAt: addHours(now, -37) },
  ];

  db.reset({
    users,
    tags,
    debates,
    opinions,
    userDebateParticipation,
    userTagFollow,
    debateTag,
    opinionLikes,
    invitations: [],
  });

  db.setAutoSave(true);
  db.save();

  console.log('Database seeded successfully!');
}
