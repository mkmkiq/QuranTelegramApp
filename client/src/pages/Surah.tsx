import { useState } from "react";
import { useParams } from "wouter";
import { ArrowLeft, Heart, Volume2, BookOpen, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";

export default function Surah() {
  const { surahNumber } = useParams<{ surahNumber: string }>();
  const [selectedAyah, setSelectedAyah] = useState<number | null>(null);
  const [userId] = useState(1); // TODO: Get from Telegram context

  const surahQuery = trpc.quran.getSurah.useQuery(
    { surahNumber: parseInt(surahNumber || "1") },
    { enabled: !!surahNumber }
  );

  const tafsirQuery = trpc.quran.getTafsir.useQuery(
    { surahNumber: parseInt(surahNumber || "1"), ayahNumber: selectedAyah || 1 },
    { enabled: !!selectedAyah }
  );

  const audioQuery = trpc.quran.getAyahAudio.useQuery(
    { surahNumber: parseInt(surahNumber || "1"), ayahNumber: selectedAyah || 1 },
    { enabled: !!selectedAyah }
  );

  const favoritesQuery = trpc.favorites.list.useQuery({ userId });

  const addFavoriteMutation = trpc.favorites.add.useMutation();
  const removeFavoriteMutation = trpc.favorites.remove.useMutation();

  const handleToggleFavorite = (ayahNumber: number) => {
    const isFav = favoritesQuery.data?.some(
      (f: any) => f.surahNumber === parseInt(surahNumber || "1") && f.ayahNumber === ayahNumber
    );

    if (isFav) {
      removeFavoriteMutation.mutate({
        userId,
        surahNumber: parseInt(surahNumber || "1"),
        ayahNumber,
      });
    } else {
      addFavoriteMutation.mutate({
        userId,
        surahNumber: parseInt(surahNumber || "1"),
        ayahNumber,
      });
    }
  };

  if (!surahQuery.data) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-900 via-slate-900 to-slate-950 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
      </div>
    );
  }

  const { surah, ayahs } = surahQuery.data;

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
          <div className="flex-1 text-right">
            <h1 className="text-2xl font-bold">{surah.name}</h1>
            <p className="text-emerald-100 text-sm">{surah.englishName}</p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Surah Info */}
        <Card className="bg-slate-800 border-slate-700 mb-6">
          <CardContent className="p-6 text-center">
            <p className="text-slate-300 mb-2">
              {surah.numberOfAyahs} آية • {surah.revelationType}
            </p>
            <p className="text-emerald-400 font-semibold">
              {surah.englishNameTranslation}
            </p>
          </CardContent>
        </Card>

        {/* Ayahs */}
        <div className="space-y-4">
          {ayahs?.map((ayah: any) => {
            const isFavorite = favoritesQuery.data?.some(
              (f: any) => f.surahNumber === surah.number && f.ayahNumber === ayah.numberInSurah
            );

            return (
              <Card
                key={ayah.number}
                className="bg-slate-800 border-slate-700 hover:border-emerald-500 transition-all cursor-pointer"
                onClick={() => setSelectedAyah(ayah.numberInSurah)}
              >
                <CardContent className="p-6">
                  {/* Ayah Number and Controls */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-slate-600 text-emerald-400 hover:bg-slate-700"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleFavorite(ayah.numberInSurah);
                        }}
                      >
                        <Heart
                          className={`w-4 h-4 ${
                            isFavorite ? "fill-current text-red-500" : ""
                          }`}
                        />
                      </Button>
                      {audioQuery.data && selectedAyah === ayah.numberInSurah && (
                        <Button
                          size="sm"
                          className="bg-emerald-600 hover:bg-emerald-700 text-white"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (audioQuery.data) {
                              const audio = new Audio(audioQuery.data);
                              audio.play();
                            }
                          }}
                        >
                          <Volume2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                    <div className="bg-emerald-600 text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">
                      {ayah.numberInSurah}
                    </div>
                  </div>

                  {/* Ayah Text */}
                  <p
                    className="text-white text-lg leading-loose mb-4 text-right"
                    dir="rtl"
                  >
                    {ayah.text}
                  </p>

                  {/* Tafsir */}
                  {selectedAyah === ayah.numberInSurah && tafsirQuery.data && (
                    <div className="mt-4 pt-4 border-t border-slate-700">
                      <div className="flex items-center gap-2 mb-2">
                        <BookOpen className="w-4 h-4 text-emerald-400" />
                        <p className="text-emerald-400 text-sm font-semibold">التفسير</p>
                      </div>
                      <p className="text-slate-300 text-sm text-right" dir="rtl">
                        {tafsirQuery.data.text}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
