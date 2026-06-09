import { generateMockChatData } from './mockData';
import { calculateWordCloud } from './statistics';
import { searchMessages } from './searchUtils';

export const runSearchVerification = () => {
  console.log('=== 搜索功能验证 ===\n');
  
  const chatData = generateMockChatData(2024);
  const wordCloudData = calculateWordCloud(chatData);
  
  console.log(`生成的聊天记录：${chatData.messages.length} 条消息`);
  console.log(`词云数据：${wordCloudData.length} 个词\n`);
  
  const testKeywords = ['旅行', '美食', '电影', '运动', '咖啡'];
  
  testKeywords.forEach(keyword => {
    console.log(`\n--- 搜索关键词: "${keyword}" ---`);
    
    const result = searchMessages(chatData, wordCloudData, keyword);
    
    if (!result) {
      console.log('搜索结果为空');
      return;
    }
    
    console.log(`✓ 匹配消息数: ${result.totalMatches}`);
    console.log(`✓ 匹配天数: ${result.matchingDates.length}`);
    console.log(`✓ 匹配月份数: ${result.matchingMonths.length}`);
    console.log(`✓ 匹配相关词: ${result.matchingWords.length > 0 ? result.matchingWords.join(', ') : '无'}`);
    
    if (result.matchingDates.length > 0) {
      console.log(`  匹配日期示例: ${result.matchingDates.slice(0, 5).join(', ')}`);
    }
    
    if (result.matchingMonths.length > 0) {
      console.log(`  匹配月份: ${result.matchingMonths.map(m => `${m.year}年${m.month + 1}月(${m.count}条)`).join(', ')}`);
    }
    
    if (result.matchedMessages.length > 0) {
      console.log(`  消息示例: "${result.matchedMessages[0].content.slice(0, 30)}..."`);
    }
    
    console.log(`\n  📊 气候图标记验证:`);
    console.log(`  - 匹配日期 ${result.matchingDates.length > 0 ? '✓ 会高亮显示' : '✗ 无匹配'}`);
    console.log(`  - 示例日期 ${result.matchingDates[0] || '无'} 将显示橙色`);
    
    console.log(`\n  🔤 词云标记验证:`);
    console.log(`  - 匹配词 ${result.matchingWords.length > 0 ? '✓ 会高亮显示' : '可能需要检查分词'}`);
    
    console.log(`\n  📅 月度摘要标记验证:`);
    console.log(`  - 匹配月份 ${result.matchingMonths.length > 0 ? '✓ 会高亮显示并显示角标' : '✗ 无匹配'}`);
  });
  
  console.log('\n=== 验证完成 ===');
  
  return {
    chatData,
    wordCloudData,
    testResults: testKeywords.map(kw => ({
      keyword: kw,
      result: searchMessages(chatData, wordCloudData, kw)
    }))
  };
};

if (typeof window !== 'undefined') {
  (window as any).runSearchVerification = runSearchVerification;
  console.log('🔍 搜索验证函数已挂载到 window.runSearchVerification');
  console.log('💡 在浏览器控制台执行 runSearchVerification() 即可查看验证结果');
}
