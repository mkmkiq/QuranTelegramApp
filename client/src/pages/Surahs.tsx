import { ArrowLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";

export default function Surahs() {
  const surahsQuery = trpc.quran.getAllSurahs.useQuery();

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-900 via-slate-900 to-slate-950">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-700 to-emerald-600 text-white p-6 shadow-lg sticky top-0 z-50">
        <div className="max-w-4xl mx-auto flex items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="sm" className="text-white hover:bg-emerald-600">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <h1 className="text-2xl font-bold">السور</h1>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-6">
        {surahsQuery.isLoading && (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
          </div>
        )}

        {surahsQuery.data && (
          <div className="space-y-3">
            {surahsQuery.data.map((surah: any) => (
              <Link key={surah.number} href={`/surah/${surah.number}`}>
                <Card className="bg-slate-800 border-slate-700 hover:border-emerald-500 cursor-pointer transition-all">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1 text-right">
                        <h3 className="text-white font-bold">{surah.name}</h3>
                        <p className="text-emerald-400 text-sm">
                          {surah.englishName}
                        </p>
                        <p className="text-slate-400 text-xs mt-1">
                          {surah.numberOfAyahs} آية • {surah.revelationType}
                        </p>
                      </div>
                      <div className="bg-emerald-600 text-white rounded-full w-12 h-12 flex items-center justify-center font-bold">
                        {surah.number}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
