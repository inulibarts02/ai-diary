"use client";

import { useState, useEffect } from "react";
import { Sparkles, BookOpen } from "lucide-react";
import { analyzeDiary } from "./actions/analyze";

export default function Home() {
  const [diary, setDiary] = useState("");
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);
  const [selectedEmoji, setSelectedEmoji] = useState<number | null>(null);
  const [diaryTitle, setDiaryTitle] = useState<string | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatDate = (date: Date) => {
    const month = date.getMonth() + 1;
    const day = date.getDate();
    return `${month}월 ${day}일`;
  };

  const getDayName = (date: Date) => {
    const days = ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"];
    return days[date.getDay()];
  };

  const formatTime = (date: Date) => {
    let hours = date.getHours();
    const minutes = date.getMinutes().toString().padStart(2, "0");
    const ampm = hours >= 12 ? "오후" : "오전";
    hours = hours % 12;
    hours = hours ? hours : 12; // 0 should be 12
    return `${ampm} ${hours}:${minutes}`;
  };

  const handleAnalyze = async () => {
    if (!diary.trim()) return;
    
    setIsAnalyzing(true);
    setAnalysisResult(null);
    setSelectedEmoji(null);
    setDiaryTitle(null);

    try {
      const result = await analyzeDiary(diary);
      setAnalysisResult(result.analysisText);
      setSelectedEmoji(result.emojiIndex);
      if (result.title) setDiaryTitle(result.title);
    } catch (error) {
      alert("분석 중 오류가 발생했습니다. 다시 시도해주세요.");
      console.error(error);
    } finally {
      setIsAnalyzing(false);
    }
  };


  const emojis = [
    { src: "😊", label: "행복" },
    { src: "😟", label: "걱정" },
    { src: "😠", label: "분노" },
    { src: "😮", label: "놀람" },
    { src: "😌", label: "평온" },
  ];

  return (
    <div className="flex min-h-screen flex-col items-center bg-[#F8FAFC] p-4 font-sans text-[#1E293B] sm:p-8">
      <div className="w-full max-w-2xl space-y-10">
        {/* Header */}
        <header className="flex items-start justify-between px-2">
          <div className="space-y-2">
            <h1 className="text-6xl font-black tracking-tight text-[#1E293B]">
              {formatDate(currentTime)}
            </h1>
            <div className="flex gap-2 text-xl font-semibold text-[#94A3B8]">
              <span>{getDayName(currentTime)}</span>
              <span>•</span>
              <span>{formatTime(currentTime)}</span>
            </div>
          </div>
          <div className="flex flex-col items-end gap-3">
            <button className="flex items-center gap-2 rounded-2xl bg-white px-5 py-2.5 text-sm font-bold text-[#475569] shadow-sm ring-1 ring-[#E2E8F0] transition-all hover:bg-gray-50 active:scale-95">
              <BookOpen size={18} className="text-[#6366F1]" />
              일기 목록
            </button>
            <h3 className="text-2xl font-black text-[#1E293B]">오늘의 일기 회고</h3>
          </div>
        </header>

        {/* Diary Input Section */}
        <div className="group relative overflow-hidden rounded-[2.5rem] bg-white p-10 shadow-[0_20px_50px_rgba(99,102,241,0.05)] ring-1 ring-[#F1F5F9] transition-all">
          <textarea
            className="h-80 w-full resize-none border-none bg-transparent p-0 text-2xl font-medium leading-relaxed text-[#334155] placeholder-[#CBD5E1] focus:ring-0 focus:outline-none"
            placeholder="오늘 하루는 어떠셨나요? 당신의 마음을 들려주세요."
            value={diary}
            onChange={(e) => setDiary(e.target.value)}
          />
          <div className="absolute right-10 bottom-10">
            <button
              onClick={handleAnalyze}
              disabled={isAnalyzing || !diary.trim()}
              className={`flex items-center gap-2 rounded-3xl bg-[#7C3AED] px-8 py-4 text-xl font-bold text-white transition-all hover:scale-105 hover:shadow-2xl hover:shadow-indigo-200 active:scale-95 disabled:opacity-40 disabled:hover:scale-100 disabled:shadow-none shadow-xl shadow-indigo-100`}
            >
              {isAnalyzing ? (
                <div className="h-6 w-6 animate-spin rounded-full border-3 border-white border-t-transparent" />
              ) : (
                <Sparkles size={24} fill="white" className="animate-pulse" />
              )}
              {isAnalyzing ? "분석 중..." : "AI 분석하기"}
            </button>
          </div>
        </div>

        {/* Title Section */}
        {diaryTitle && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 text-center py-4">
            <h2 className="text-3xl font-black text-[#1E293B]">{diaryTitle}</h2>
          </div>
        )}

        {/* Sentiment Emoji Section */}
        <div className="rounded-[2.5rem] bg-white p-8 shadow-[0_10px_40px_rgba(99,102,241,0.03)] ring-1 ring-[#F1F5F9]">
          <div className="flex w-full items-center justify-around">
            {emojis.map((emoji, index) => (
              <div
                key={index}
                className={`flex h-20 w-20 cursor-pointer flex-col items-center justify-center gap-2 rounded-full transition-all duration-500 ${
                  selectedEmoji === index
                    ? "scale-110 bg-[#EEF2FF] shadow-inner ring-2 ring-indigo-50"
                    : "hover:bg-gray-50"
                }`}
                onClick={() => setSelectedEmoji(index)}
              >
                <span className={`text-4xl transition-all duration-300 ${
                  selectedEmoji === index ? "scale-110 grayscale-0" : "grayscale opacity-40 hover:grayscale-0 hover:opacity-100"
                }`}>
                  {emoji.src}
                </span>
                {selectedEmoji === index && (
                  <span className="text-xs font-bold text-[#6366F1]">{emoji.label}</span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* AI Analysis Result Section */}
        {analysisResult && (
          <div className="animate-in fade-in slide-in-from-bottom-8 duration-1000 zoom-in-95 space-y-6 rounded-[2.5rem] bg-gradient-to-br from-white to-[#F8FAFC] p-10 shadow-[0_20px_60px_rgba(99,102,241,0.08)] ring-1 ring-[#F1F5F9]">
            <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-6">
              <h4 className="flex items-center gap-3 text-2xl font-black text-[#1E293B]">
                <div className="rounded-xl bg-[#EEF2FF] p-2">
                  <Sparkles size={24} className="text-[#7C3AED]" />
                </div>
                AI 일기 감성 분석 결과
              </h4>
              <div className="rounded-full bg-indigo-50 px-4 py-1.5 text-sm font-bold text-[#6366F1]">
                Gemini 3.1 Flash
              </div>
            </div>
            <p className="text-xl leading-relaxed font-medium text-[#475569]">
              {analysisResult}
            </p>
          </div>
        )}

        {/* Action Buttons */}
        {analysisResult && (
          <div className="flex justify-center gap-4 animate-in fade-in slide-in-from-bottom-8 duration-1000 zoom-in-95 pb-10">
            <button 
              onClick={() => {
                setDiary("");
                setAnalysisResult(null);
                setSelectedEmoji(null);
                setDiaryTitle(null);
              }}
              className="flex-1 max-w-[200px] flex items-center justify-center gap-2 rounded-2xl bg-white px-8 py-4 text-xl font-bold text-[#475569] shadow-sm ring-1 ring-[#E2E8F0] transition-all hover:bg-gray-50 active:scale-95"
            >
              재시작
            </button>
            <button className="flex-1 max-w-[200px] flex items-center justify-center gap-2 rounded-2xl bg-[#6366F1] px-8 py-4 text-xl font-bold text-white shadow-xl shadow-indigo-200 transition-all hover:bg-[#4F46E5] hover:scale-105 active:scale-95">
              저장
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

