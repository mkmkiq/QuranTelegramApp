import { useState } from "react";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";

export default function Juz() {
  const [selectedJuz, setSelectedJuz] = useState<number | null>(null);

  const juzQuery = trpc.quran.getJuz.useQuery(
    { juzNumber: selectedJuz || 1 },
    { enabled: !!selectedJuz }
  );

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
          <h1 className="text-2xl font-bold">الأجزاء</h1>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Juz Selection */}
        <div className="grid grid-cols-3 md:grid-cols-5 gap-3 mb-8">
          {Array.from({ length: 30 }, (_, i) => i + 1).map((juzNum) => (
            <button
              key={juzNum}
              onClick={() => setSelectedJuz(juzNum)}
              className={`p-3 rounded-lg font-bold transition-all ${
                selectedJuz === juzNum
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              {juzNum}
            </button>
          ))}
        </div>

        {/* Ayahs */}
        {juzQuery.isLoading && (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
          </div>
        )}

        {juzQuery.data && (
          <div className="space-y-4">
            <p className="text-slate-400 text-sm mb-4">
              الجزء {selectedJuz} • {juzQuery.data.length} آية
            </p>
            {juzQuery.data.map((ayah: any, idx: number) => (
              <Card key={idx} className="bg-slate-800 border-slate-700">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="bg-emerald-600 text-white rounded-full w-8 h-8 flex items-center justify-center text-xs font-bold">
                      {ayah.numberInSurah}
                    </div>
                    <p className="text-emerald-400 text-xs">
                      سورة {ayah.surah} - الآية {ayah.numberInSurah}
                    </p>
                  </div>
                  <p
                    className="text-white text-lg leading-loose text-right"
                    dir="rtl"
                  >
                    {ayah.text}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
