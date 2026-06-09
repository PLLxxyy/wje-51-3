import { useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';
import { useChatStore } from '@/store/useChatStore';
import { getMonthName } from '@/utils/dateUtils';
import { cn } from '@/lib/utils';

interface MonthSelectorProps {
  selectedYear: number;
  selectedMonth: number;
  onSelect: (year: number, month: number) => void;
}

const MonthSelector = ({ selectedYear, selectedMonth, onSelect }: MonthSelectorProps) => {
  const { currentTheme } = useTheme();
  const chatData = useChatStore(state => state.chatData);
  const searchResult = useChatStore(state => state.searchResult);
  const searchKeyword = useChatStore(state => state.searchKeyword);

  const matchingMonthsMap = useMemo(() => {
    const map = new Map<string, number>();
    if (searchResult?.matchingMonths) {
      searchResult.matchingMonths.forEach(m => {
        map.set(`${m.year}-${m.month}`, m.count);
      });
    }
    return map;
  }, [searchResult]);

  const availableMonths = useMemo(() => {
    if (!chatData) return [];
    
    const months = new Set<string>();
    Object.keys(chatData.dayStats).forEach(date => {
      const [year, month] = date.split('-');
      months.add(`${year}-${parseInt(month) - 1}`);
    });
    
    return Array.from(months).map(m => {
      const [year, month] = m.split('-').map(Number);
      return { year, month };
    }).sort((a, b) => {
      if (a.year !== b.year) return a.year - b.year;
      return a.month - b.month;
    });
  }, [chatData]);

  const getMonthMatchCount = (year: number, month: number): number | undefined => {
    return matchingMonthsMap.get(`${year}-${month}`);
  };

  const currentIndex = useMemo(() => {
    return availableMonths.findIndex(
      m => m.year === selectedYear && m.month === selectedMonth
    );
  }, [availableMonths, selectedYear, selectedMonth]);

  const handlePrev = () => {
    if (currentIndex > 0) {
      const prev = availableMonths[currentIndex - 1];
      onSelect(prev.year, prev.month);
    }
  };

  const handleNext = () => {
    if (currentIndex < availableMonths.length - 1) {
      const next = availableMonths[currentIndex + 1];
      onSelect(next.year, next.month);
    }
  };

  return (
    <div 
      className="rounded-2xl p-6"
      style={{ 
        backgroundColor: currentTheme.colors.cardBg,
        boxShadow: currentTheme.colors.shadow
      }}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 
          className="text-lg font-bold"
          style={{ color: currentTheme.colors.text }}
        >
          选择月份
        </h3>
        {searchResult && searchResult.totalMatches > 0 && (
          <div 
            className="text-xs px-2 py-1 rounded-full font-medium"
            style={{ 
              backgroundColor: '#F59E0B20',
              color: '#F59E0B',
            }}
          >
            🔍 "{searchKeyword}" 分布在 {searchResult.matchingMonths.length} 个月
          </div>
        )}
      </div>

      <div className="flex items-center justify-between mb-4">
        <button
          onClick={handlePrev}
          disabled={currentIndex <= 0}
          className={cn(
            "p-2 rounded-lg transition-all",
            currentIndex > 0 ? "hover:scale-105" : "opacity-30 cursor-not-allowed"
          )}
          style={{ color: currentTheme.colors.textSecondary }}
        >
          <ChevronLeft size={20} />
        </button>
        
        <div className="text-center">
          <div 
            className="text-2xl font-bold"
            style={{ color: currentTheme.colors.text }}
          >
            {selectedYear}年 {getMonthName(selectedMonth)}
          </div>
        </div>
        
        <button
          onClick={handleNext}
          disabled={currentIndex >= availableMonths.length - 1}
          className={cn(
            "p-2 rounded-lg transition-all",
            currentIndex < availableMonths.length - 1 ? "hover:scale-105" : "opacity-30 cursor-not-allowed"
          )}
          style={{ color: currentTheme.colors.textSecondary }}
        >
          <ChevronRight size={20} />
        </button>
      </div>

      <div className="grid grid-cols-6 gap-2">
        {availableMonths.map(({ year, month }) => {
          const isSelected = year === selectedYear && month === selectedMonth;
          const matchCount = getMonthMatchCount(year, month);
          const isMatching = matchCount !== undefined && matchCount > 0;
          return (
            <button
              key={`${year}-${month}`}
              onClick={() => onSelect(year, month)}
              className={cn(
                "py-2 px-1 rounded-lg text-sm font-medium transition-all duration-200 relative group",
                isSelected ? "scale-105" : "hover:scale-105 opacity-70 hover:opacity-100"
              )}
              style={{
                backgroundColor: isMatching 
                  ? isSelected 
                    ? currentTheme.colors.accent 
                    : '#F59E0B'
                  : isSelected 
                  ? currentTheme.colors.accent 
                  : currentTheme.colors.bgSecondary,
                color: isMatching || isSelected ? '#fff' : currentTheme.colors.text,
                boxShadow: isMatching && !isSelected ? '0 0 0 2px #F59E0B40' : 'none'
              }}
            >
              <span>{month + 1}月</span>
              {isMatching && (
                <span 
                  className="absolute -top-1 -right-1 bg-white text-amber-600 text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center shadow-sm"
                >
                  {matchCount}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default MonthSelector;
