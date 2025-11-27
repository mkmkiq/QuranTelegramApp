import { useState, useEffect } from "react";
import { ArrowLeft, Heart, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";

export default function Favorites() {
  const [userId] = useState(1); // TODO: Get from Telegram context
  const [ayahDetails, setAyahDetails] = useState<any[]>([]);

  const favoritesQuery = trpc.favorites.list.useQuery({ userId });

  // Fetch details for each favorite
  useEffect(() => {
    if (favoritesQuery.data && favoritesQuery.data.length > 0) {
      const fetchDetails = async () => {
        const details = await Promise.all(
          favoritesQuery.data.map((fav: any) =>
            fetch(
              `https://api.alquran.cloud/v1/ayah/${fav.surahNumber}:${fav.ayahNumber}`
            )
              .then((res) => res.json())
              .then((data) => ({
                ...fav,
                text: data.data?.text,
                surahName: data.data?.surah?.name,
              }))
          )
        );
        setAyahDetails(details);
      };
      fetchDetails();
    }
  }, [favoritesQuery.data]);

  const removeFavoriteMutation = trpc.favorites.remove.useMutation();

  const handleRemoveFavorite = (surahNumber: number, ayahNumber: number) => {
    removeFavoriteMutation.mutate({ userId, surahNumber, ayahNumber });
    setAyahDetails(
      ayahDetails.filter(
        (a) => !(a.surahNumber === surahNumber && a.ayahNumber === ayahNumber)
      )
    );
  };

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
          <h1 className="text-2xl font-bold">المفضلة</h1>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-6">
        {favoritesQuery.isLoading && (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
          </div>
        )}

        {ayahDetails.length === 0 && !favoritesQuery.isLoading && (
          <Card className="bg-slate-800 border-slate-700">
            <CardContent className="py-12 text-center">
              <Heart className="w-12 h-12 mx-auto mb-4 text-slate-600" />
              <p className="text-slate-400 text-lg">لم تضف أي آيات للمفضلة</p>
              <p className="text-slate-500 text-sm mt-2">
                أضف آياتك المفضلة لتجدها هنا
              </p>
            </CardContent>
          </Card>
        )}

        {ayahDetails.length > 0 && (
          <div className="space-y-4">
            <p className="text-slate-400 text-sm">
              {ayahDetails.length} آية مفضلة
            </p>
            {ayahDetails.map((ayah, idx) => (
              <Link
                key={idx}
                href={`/surah/${ayah.surahNumber}`}
              >
                <Card className="bg-slate-800 border-slate-700 hover:border-emerald-500 transition-all cursor-pointer">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-slate-600 text-red-500 hover:bg-slate-700"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleRemoveFavorite(ayah.surahNumber, ayah.ayahNumber);
                        }}
                      >
                        <Heart className="w-4 h-4 fill-current" />
                      </Button>
                      <div className="text-right">
                        <p className="text-emerald-400 text-sm font-semibold">
                          {ayah.surahName} - الآية {ayah.ayahNumber}
                        </p>
                      </div>
                    </div>
                    <p
                      className="text-white text-lg leading-loose text-right"
                      dir="rtl"
                    >
                      {ayah.text}
                    </p>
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
