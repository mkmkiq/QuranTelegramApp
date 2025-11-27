import { useState } from "react";
import { Book, Search, Heart, Bookmark, Settings, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { Link } from "wouter";

export default function Home() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  const surahsQuery = trpc.quran.getAllSurahs.useQuery();
  const searchQuery_trpc = trpc.quran.search.useQuery(
    { query: searchQuery },
    { enabled: isSearching && searchQuery.length > 0 }
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setIsSearching(true);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-900 via-slate-900 to-slate-950">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-700 to-emerald-600 text-white p-6 shadow-lg">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-4">
            <Book className="w-8 h-8" />
            <h1 className="text-3xl font-bold">القرآن الكريم</h1>
          </div>
          <p className="text-emerald-100">اقرأ وتعلم القرآن الكريم</p>
        </div>
      </div>

      {/* Search Section */}
      <div className="max-w-4xl mx-auto px-4 py-6">
        <form onSubmit={handleSearch} className="mb-8">
          <div className="flex gap-2">
            <Input
              type="text"
              placeholder="ابحث عن آية أو سورة..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-slate-800 border-slate-700 text-white placeholder-slate-400 focus:border-emerald-500 text-right"
              dir="rtl"
            />
            <Button
              type="submit"
              disabled={searchQuery_trpc.isLoading}
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              <Search className="w-4 h-4" />
            </Button>
          </div>
        </form>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Link href="/surahs">
            <Card className="bg-slate-800 border-slate-700 hover:border-emerald-500 cursor-pointer transition-all">
              <CardContent className="p-4 text-center">
                <Book className="w-6 h-6 mx-auto mb-2 text-emerald-400" />
                <p className="text-white text-sm font-semibold">السور</p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/juz">
            <Card className="bg-slate-800 border-slate-700 hover:border-emerald-500 cursor-pointer transition-all">
              <CardContent className="p-4 text-center">
                <Volume2 className="w-6 h-6 mx-auto mb-2 text-emerald-400" />
                <p className="text-white text-sm font-semibold">الأجزاء</p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/favorites">
            <Card className="bg-slate-800 border-slate-700 hover:border-emerald-500 cursor-pointer transition-all">
              <CardContent className="p-4 text-center">
                <Heart className="w-6 h-6 mx-auto mb-2 text-emerald-400" />
                <p className="text-white text-sm font-semibold">المفضلة</p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/settings">
            <Card className="bg-slate-800 border-slate-700 hover:border-emerald-500 cursor-pointer transition-all">
              <CardContent className="p-4 text-center">
                <Settings className="w-6 h-6 mx-auto mb-2 text-emerald-400" />
                <p className="text-white text-sm font-semibold">الإعدادات</p>
              </CardContent>
            </Card>
          </Link>
        </div>

        {/* Search Results */}
        {isSearching && searchQuery_trpc.isLoading && (
          <div className="text-center py-8">
            <div className="inline-block animate-spin">
              <Search className="w-8 h-8 text-emerald-400" />
            </div>
          </div>
        )}

        {isSearching && searchQuery_trpc.data && searchQuery_trpc.data.length > 0 && (
          <div>
            <h2 className="text-xl font-bold text-white mb-4">نتائج البحث</h2>
            <div className="space-y-3">
              {searchQuery_trpc.data.slice(0, 10).map((ayah: any, idx: number) => (
                <Link key={idx} href={`/surah/${ayah.surah}`}>
                  <Card className="bg-slate-800 border-slate-700 hover:border-emerald-500 cursor-pointer transition-all">
                    <CardContent className="p-4">
                      <p className="text-emerald-400 text-sm mb-2">
                        سورة {ayah.surah} - الآية {ayah.numberInSurah}
                      </p>
                      <p className="text-white text-right" dir="rtl">
                        {ayah.text}
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Surahs List */}
        {!isSearching && surahsQuery.data && (
          <div>
            <h2 className="text-xl font-bold text-white mb-4">السور</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {surahsQuery.data.map((surah: any) => (
                <Link key={surah.number} href={`/surah/${surah.number}`}>
                  <Card className="bg-slate-800 border-slate-700 hover:border-emerald-500 cursor-pointer transition-all">
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start">
                        <div className="text-right flex-1">
                          <h3 className="text-white font-bold text-lg">{surah.name}</h3>
                          <p className="text-emerald-400 text-sm">{surah.englishName}</p>
                          <p className="text-slate-400 text-xs mt-1">
                            {surah.numberOfAyahs} آية • {surah.revelationType}
                          </p>
                        </div>
                        <div className="bg-emerald-600 text-white rounded-full w-10 h-10 flex items-center justify-center font-bold">
                          {surah.number}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
