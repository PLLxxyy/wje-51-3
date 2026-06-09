import { ChatData, SearchResult, WordItem } from '@/types';
import { formatDate } from './dateUtils';

export const searchMessages = (
  chatData: ChatData,
  wordCloudData: WordItem[],
  keyword: string
): SearchResult | null => {
  if (!keyword.trim() || !chatData?.messages) {
    return null;
  }

  const lowerKeyword = keyword.toLowerCase().trim();
  const { messages } = chatData;

  const matchedMessages: SearchResult['matchedMessages'] = [];
  const matchingDatesSet = new Set<string>();
  const matchingMonthsMap = new Map<string, { year: number; month: number; count: number }>();

  for (const msg of messages) {
    if (msg.type !== 'text' || !msg.content) continue;

    const contentLower = msg.content.toLowerCase();
    if (contentLower.includes(lowerKeyword)) {
      const date = formatDate(new Date(msg.timestamp));
      const year = new Date(msg.timestamp).getFullYear();
      const month = new Date(msg.timestamp).getMonth();
      const monthKey = `${year}-${month}`;

      matchedMessages.push({
        id: msg.id,
        content: msg.content,
        date,
        timestamp: msg.timestamp,
      });

      matchingDatesSet.add(date);

      const existing = matchingMonthsMap.get(monthKey);
      if (existing) {
        existing.count++;
      } else {
        matchingMonthsMap.set(monthKey, { year, month, count: 1 });
      }
    }
  }

  const matchingWords: string[] = [];
  if (wordCloudData) {
    for (const item of wordCloudData) {
      if (item.word.toLowerCase().includes(lowerKeyword)) {
        matchingWords.push(item.word);
      }
    }
  }

  if (matchedMessages.length === 0) {
    return {
      matchingDates: [],
      matchingWords: [],
      matchingMonths: [],
      totalMatches: 0,
      matchedMessages: [],
    };
  }

  return {
    matchingDates: Array.from(matchingDatesSet).sort(),
    matchingWords,
    matchingMonths: Array.from(matchingMonthsMap.values()).sort((a, b) => {
      if (a.year !== b.year) return a.year - b.year;
      return a.month - b.month;
    }),
    totalMatches: matchedMessages.length,
    matchedMessages,
  };
};

export const highlightKeyword = (text: string, keyword: string): string => {
  if (!keyword.trim()) return text;
  
  const lowerText = text.toLowerCase();
  const lowerKeyword = keyword.toLowerCase().trim();
  const index = lowerText.indexOf(lowerKeyword);
  
  if (index === -1) return text;
  
  return text.slice(0, index) + 
         `<mark class="bg-yellow-300 text-yellow-900 px-0.5 rounded">${text.slice(index, index + keyword.length)}</mark>` + 
         text.slice(index + keyword.length);
};

export const getKeywordContext = (content: string, keyword: string, contextLength: number = 20): string => {
  if (!keyword.trim()) return content;

  const lowerContent = content.toLowerCase();
  const lowerKeyword = keyword.toLowerCase().trim();
  const index = lowerContent.indexOf(lowerKeyword);

  if (index === -1) return content;

  const start = Math.max(0, index - contextLength);
  const end = Math.min(content.length, index + keyword.length + contextLength);

  let result = '';
  if (start > 0) result += '...';
  result += content.slice(start, end);
  if (end < content.length) result += '...';

  return result;
};
