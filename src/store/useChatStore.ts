import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ChatData, Statistics, WordItem, Theme, SearchResult } from '@/types';
import { themes, getThemeById } from '@/utils/themes';

interface ChatState {
  chatData: ChatData | null;
  statistics: Statistics | null;
  wordCloudData: WordItem[];
  currentTheme: Theme;
  selectedMonth: { year: number; month: number } | null;
  isLoading: boolean;
  searchKeyword: string;
  searchResult: SearchResult | null;
  isSearching: boolean;
  
  setChatData: (data: ChatData) => void;
  setStatistics: (stats: Statistics) => void;
  setWordCloudData: (data: WordItem[]) => void;
  setTheme: (themeId: string) => void;
  selectMonth: (year: number, month: number) => void;
  setLoading: (loading: boolean) => void;
  clearData: () => void;
  setSearchKeyword: (keyword: string) => void;
  setSearchResult: (result: SearchResult | null) => void;
  setIsSearching: (searching: boolean) => void;
  clearSearch: () => void;
}

export const useChatStore = create<ChatState>()(
  persist(
    (set) => ({
      chatData: null,
      statistics: null,
      wordCloudData: [],
      currentTheme: themes[0],
      selectedMonth: null,
      isLoading: false,
      searchKeyword: '',
      searchResult: null,
      isSearching: false,
      
      setChatData: (data) => set({ chatData: data }),
      setStatistics: (stats) => set({ statistics: stats }),
      setWordCloudData: (data) => set({ wordCloudData: data }),
      setTheme: (themeId) => set({ currentTheme: getThemeById(themeId) }),
      selectMonth: (year, month) => set({ selectedMonth: { year, month } }),
      setLoading: (loading) => set({ isLoading: loading }),
      clearData: () => set({ 
        chatData: null, 
        statistics: null, 
        wordCloudData: [], 
        selectedMonth: null,
        searchKeyword: '',
        searchResult: null,
        isSearching: false,
      }),
      setSearchKeyword: (keyword) => set({ searchKeyword: keyword }),
      setSearchResult: (result) => set({ searchResult: result }),
      setIsSearching: (searching) => set({ isSearching: searching }),
      clearSearch: () => set({ searchKeyword: '', searchResult: null, isSearching: false }),
    }),
    {
      name: 'chat-visualizer-storage',
      partialize: (state) => ({ 
        currentTheme: state.currentTheme 
      }),
    }
  )
);
