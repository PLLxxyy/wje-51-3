import { useState, useCallback, useEffect } from 'react';
import { useTheme } from '@/hooks/useTheme';
import { useChatStore } from '@/store/useChatStore';
import { searchMessages } from '@/utils/searchUtils';
import { cn } from '@/lib/utils';

const SearchBox = () => {
  const { currentTheme } = useTheme();
  const chatData = useChatStore(state => state.chatData);
  const wordCloudData = useChatStore(state => state.wordCloudData);
  const searchKeyword = useChatStore(state => state.searchKeyword);
  const searchResult = useChatStore(state => state.searchResult);
  const setSearchKeyword = useChatStore(state => state.setSearchKeyword);
  const setSearchResult = useChatStore(state => state.setSearchResult);
  const setIsSearching = useChatStore(state => state.setIsSearching);
  const clearSearch = useChatStore(state => state.clearSearch);

  const [inputValue, setInputValue] = useState(searchKeyword);

  useEffect(() => {
    setInputValue(searchKeyword);
  }, [searchKeyword]);

  const handleSearch = useCallback(() => {
    if (!chatData) return;

    setIsSearching(true);
    setSearchKeyword(inputValue);

    setTimeout(() => {
      const result = searchMessages(chatData, wordCloudData, inputValue);
      setSearchResult(result);
      setIsSearching(false);
    }, 50);
  }, [chatData, wordCloudData, inputValue, setSearchKeyword, setSearchResult, setIsSearching]);

  const handleClear = useCallback(() => {
    setInputValue('');
    clearSearch();
  }, [clearSearch]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    } else if (e.key === 'Escape') {
      handleClear();
    }
  }, [handleSearch, handleClear]);

  if (!chatData) return null;

  const hasSearchResult = searchResult && searchResult.totalMatches > 0;
  const noResults = searchResult && searchResult.totalMatches === 0;

  return (
    <div className="w-full">
      <div className="relative">
        <div 
          className="flex items-center rounded-xl overflow-hidden border transition-all duration-200"
          style={{ 
            backgroundColor: currentTheme.colors.cardBg,
            borderColor: currentTheme.colors.border,
          }}
        >
          <span 
            className="pl-4 pr-2 text-xl"
            style={{ color: currentTheme.colors.textSecondary }}
          >
            🔍
          </span>
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="搜索聊天关键词..."
            className={cn(
              "flex-1 py-3 pr-2 bg-transparent outline-none text-base",
              "placeholder:opacity-50"
            )}
            style={{ color: currentTheme.colors.text }}
          />
          {inputValue && (
            <button
              onClick={handleClear}
              className={cn(
                "px-3 py-2 text-sm transition-colors",
                "hover:opacity-80 active:opacity-60"
              )}
              style={{ color: currentTheme.colors.textSecondary }}
            >
              ✕
            </button>
          )}
          <button
            onClick={handleSearch}
            className={cn(
              "px-5 py-3 text-sm font-medium transition-all duration-200",
              "hover:opacity-90 active:opacity-75"
            )}
            style={{ 
              backgroundColor: currentTheme.colors.accent,
              color: '#ffffff',
            }}
          >
            搜索
          </button>
        </div>
      </div>

      {searchResult && (
        <div 
          className="mt-3 px-4 py-3 rounded-xl text-sm"
          style={{ 
            backgroundColor: currentTheme.colors.cardBg,
            border: `1px solid ${currentTheme.colors.border}`,
          }}
        >
          {hasSearchResult ? (
            <div className="flex flex-wrap gap-4">
              <div>
                <span style={{ color: currentTheme.colors.textSecondary }}>共找到 </span>
                <span 
                  className="font-bold"
                  style={{ color: currentTheme.colors.accent }}
                >
                  {searchResult.totalMatches}
                </span>
                <span style={{ color: currentTheme.colors.textSecondary }}> 条匹配</span>
              </div>
              <div>
                <span style={{ color: currentTheme.colors.textSecondary }}>📅 </span>
                <span 
                  className="font-bold"
                  style={{ color: currentTheme.colors.accent }}
                >
                  {searchResult.matchingDates.length}
                </span>
                <span style={{ color: currentTheme.colors.textSecondary }}> 天</span>
              </div>
              <div>
                <span style={{ color: currentTheme.colors.textSecondary }}>📊 </span>
                <span 
                  className="font-bold"
                  style={{ color: currentTheme.colors.accent }}
                >
                  {searchResult.matchingMonths.length}
                </span>
                <span style={{ color: currentTheme.colors.textSecondary }}> 个月</span>
              </div>
              {searchResult.matchingWords.length > 0 && (
                <div>
                  <span style={{ color: currentTheme.colors.textSecondary }}>🔤 相关词: </span>
                  {searchResult.matchingWords.slice(0, 5).map((word, i) => (
                    <span
                      key={i}
                      className="inline-block px-2 py-0.5 rounded-full text-xs font-medium ml-1"
                      style={{ 
                        backgroundColor: currentTheme.colors.accent + '20',
                        color: currentTheme.colors.accent,
                      }}
                    >
                      {word}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ) : noResults ? (
            <div style={{ color: currentTheme.colors.textSecondary }}>
              😔 未找到包含 "{searchKeyword}" 的记录，换个关键词试试？
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
};

export default SearchBox;
