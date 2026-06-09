import { Message, ChatData } from '@/types';
import { formatDate, getMonthName } from './dateUtils';
import { buildChatData } from './parsers';

const SENDERS = ['小明', '小红'];

const TOPICS = [
  ['今天天气真好', '是啊，适合出去玩', '想去哪里？', '公园吧，散散步', '好呀，下午见'],
  ['吃饭了吗', '刚吃完，你呢', '还没，不知道吃什么', '楼下新开了一家面馆', '走走走，去尝尝'],
  ['晚上看电影吗', '有什么好看的', '最近那个科幻片评分很高', '好啊，几点', '7点的场怎么样', '可以，我买票'],
  ['周末有安排吗', '还没有呢', '一起去爬山吧', '好啊，凤凰山怎么样', '可以，早上8点出发'],
  ['在干嘛', '在加班，好烦', '辛苦啦，几点下班', '可能要9点', '那我等你，一起吃宵夜', '好呀，爱你'],
  ['今天工作好累', '抱抱，怎么了', '项目出问题了', '别着急，慢慢解决', '嗯，有你真好'],
  ['晚安', '晚安，梦到我哦', '哈哈，会的', '早点睡，明天见', '明天见，么么哒'],
  ['生日快乐！', '哇，你记得！', '当然，你的生日怎么会忘', '谢谢你，我好开心', '晚上给你过生日', '好期待'],
  ['你喜欢猫还是狗', '都喜欢，但更喜欢猫', '我也是，猫太可爱了', '以后我们养一只吧', '好呀，养只英短'],
  ['今天降温了', '是啊，好冷', '多穿点衣服', '你也是，别感冒了', '知道啦，关心我', '当然关心你'],
  ['吃午饭了吗', '正在吃，你呢', '刚吃完，今天食堂菜不错', '我们食堂还是老样子', '周末我做饭给你吃', '好呀，期待你的手艺'],
  ['在吗在吗', '在呢，怎么了', '有个好消息', '什么好消息', '我涨工资啦！', '哇，太棒了！庆祝一下'],
  ['你觉得我穿这件衣服好看吗', '好看，特别适合你', '真的吗？会不会太花哨', '不会，很有气质', '那我买了', '买！'],
  ['今天下雨了', '是啊，出门记得带伞', '你带了吗', '带了，下班我接你', '好的，等你', '嗯嗯'],
  ['早安', '早安，今天醒得好早', '想你了就醒了', '嘴真甜', '哈哈，实话实说'],
  ['假期想去旅行', '想去哪里旅行？', '云南旅行怎么样？', '好呀，我也想去旅行很久了', '那我们规划一下旅行路线'],
  ['这家美食太好吃了', '什么美食？', '火锅呀，这家美食店超火', '周末去试试美食', '好，一起去吃美食'],
  ['最近新出的电影看了吗', '什么电影？', '那个悬疑电影超好看', '我也喜欢看电影', '晚上一起去看电影吧'],
  ['今天去运动了吗', '去了，运动了一小时', '什么运动？', '跑步，运动完感觉超棒', '我也该多运动运动了'],
  ['这家咖啡真不错', '什么咖啡？', '拿铁，这家咖啡店超有氛围', '下午一起去喝咖啡', '好呀，聊聊最近的事'],
  ['买了新书', '什么书？', '一本关于旅行的书', '我也喜欢看书', '看完借你看'],
  ['周末去野餐', '好主意，准备什么食物？', '三明治、水果、饮料', '太完美了', '期待周末的野餐'],
  ['学了一道新菜', '什么菜？', '红烧肉', '厉害呀', '周末做给你尝尝'],
];

export const generateMockMessages = (year: number = 2024): Message[] => {
  const messages: Message[] = [];
  let idCounter = 0;
  
  const startDate = new Date(year, 0, 1);
  const endDate = new Date(year, 11, 31);
  
  for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
    const date = new Date(d);
    const dayOfWeek = date.getDay();
    const month = date.getMonth();
    
    let messageCount: number;
    const random = Math.random();
    
    if (random < 0.05) {
      messageCount = 0;
    } else if (random < 0.15) {
      messageCount = Math.floor(Math.random() * 10) + 1;
    } else if (random < 0.5) {
      messageCount = Math.floor(Math.random() * 30) + 10;
    } else if (random < 0.85) {
      messageCount = Math.floor(Math.random() * 50) + 30;
    } else if (random < 0.95) {
      messageCount = Math.floor(Math.random() * 100) + 50;
    } else {
      messageCount = Math.floor(Math.random() * 150) + 100;
    }
    
    if ((month === 1 && date.getDate() === 14) ||
        (month === 5 && date.getDate() === 20) ||
        (month === 7 && date.getDate() === 7) ||
        (month === 11 && date.getDate() === 25)) {
      messageCount = Math.floor(Math.random() * 100) + 80;
    }
    
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      messageCount = Math.floor(messageCount * 1.3);
    }
    
    const isTravelDay = (month === 2 && date.getDate() >= 10 && date.getDate() <= 20) ||
                       (month === 5 && date.getDate() >= 15 && date.getDate() <= 25) ||
                       (month === 8 && date.getDate() >= 1 && date.getDate() <= 10);
    const isFoodMonth = month === 0 || month === 3 || month === 6 || month === 9;
    const isMovieDay = date.getDate() === 1 || date.getDate() === 15;
    
    for (let i = 0; i < messageCount; i++) {
      const hour = Math.floor(Math.random() * 16) + 8;
      const minute = Math.floor(Math.random() * 60);
      const second = Math.floor(Math.random() * 60);
      
      const msgDate = new Date(date);
      msgDate.setHours(hour, minute, second);
      
      let topicIndex = i % 5;
      let topic: string[];
      
      if (isTravelDay && Math.random() < 0.4) {
        topic = TOPICS[15];
      } else if (isFoodMonth && Math.random() < 0.3) {
        topic = TOPICS[16];
      } else if (isMovieDay && Math.random() < 0.35) {
        topic = TOPICS[17];
      } else {
        topic = TOPICS[Math.floor(Math.random() * TOPICS.length)];
      }
      
      topicIndex = i % topic.length;
      const senderIndex = (topicIndex + Math.floor(Math.random() * 2)) % 2;
      
      let content = topic[topicIndex % topic.length];
      if (Math.random() < 0.3) {
        const extraWords = ['哈哈', '嗯嗯', '对呀', '是的', '哈哈哈'];
        content += ' ' + extraWords[Math.floor(Math.random() * extraWords.length)];
      }
      
      let type: Message['type'] = 'text';
      if (Math.random() < 0.05) {
        type = 'image';
        content = '[图片]';
      } else if (Math.random() < 0.08) {
        type = 'emoji';
        content = ['[微笑]', '[开心]', '[爱心]', '[哈哈]', '[点赞]'][Math.floor(Math.random() * 5)];
      }
      
      messages.push({
        id: `msg_${idCounter++}`,
        timestamp: msgDate.getTime(),
        sender: SENDERS[senderIndex],
        content,
        type
      });
    }
  }
  
  return messages.sort((a, b) => a.timestamp - b.timestamp);
};

export const generateMockChatData = (year: number = 2024): ChatData => {
  const messages = generateMockMessages(year);
  return buildChatData(messages);
};

export const getMockDataText = (): string => {
  const messages = generateMockMessages(2024);
  return messages.map(m => {
    const date = new Date(m.timestamp);
    const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}:${String(date.getSeconds()).padStart(2, '0')}`;
    return `${dateStr} ${m.sender}\n${m.content}\n`;
  }).join('\n');
};
