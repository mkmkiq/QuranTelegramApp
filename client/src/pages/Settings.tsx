import { useState, useEffect } from "react";
import { ArrowLeft, Moon, Sun, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";

export default function Settings() {
  const [userId] = useState(1); // TODO: Get from Telegram context
  const [fontSize, setFontSize] = useState(16);
  const [darkMode, setDarkMode] = useState(true);
  const [showTafsir, setShowTafsir] = useState(true);

  const preferencesQuery = trpc.preferences.get.useQuery({ userId });
  const updatePreferencesMutation = trpc.preferences.update.useMutation();

  useEffect(() => {
    if (preferencesQuery.data) {
      setFontSize(preferencesQuery.data.fontSize);
      setDarkMode(preferencesQuery.data.darkMode);
      setShowTafsir(preferencesQuery.data.showTafsir);
    }
  }, [preferencesQuery.data]);

  const handleSavePreferences = () => {
    updatePreferencesMutation.mutate({
      userId,
      fontSize,
      darkMode,
      showTafsir,
    });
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
          <h1 className="text-2xl font-bold">الإعدادات</h1>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Font Size */}
        <Card className="bg-slate-800 border-slate-700 mb-4">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <label className="text-white font-semibold">حجم الخط</label>
              <span className="text-emerald-400 font-bold">{fontSize}px</span>
            </div>
            <input
              type="range"
              min="12"
              max="28"
              value={fontSize}
              onChange={(e) => setFontSize(parseInt(e.target.value))}
              className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
            />
            <div className="flex justify-between text-slate-400 text-xs mt-2">
              <span>صغير</span>
              <span>كبير</span>
            </div>
          </CardContent>
        </Card>

        {/* Dark Mode Toggle */}
        <Card className="bg-slate-800 border-slate-700 mb-4">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {darkMode ? (
                  <Moon className="w-5 h-5 text-emerald-400" />
                ) : (
                  <Sun className="w-5 h-5 text-yellow-400" />
                )}
                <label className="text-white font-semibold">الوضع الليلي</label>
              </div>
              <button
                onClick={() => setDarkMode(!darkMode)}
                className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors ${
                  darkMode ? "bg-emerald-600" : "bg-slate-600"
                }`}
              >
                <span
                  className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform ${
                    darkMode ? "translate-x-7" : "translate-x-1"
                  }`}
                />
              </button>
            </div>
          </CardContent>
        </Card>

        {/* Show Tafsir Toggle */}
        <Card className="bg-slate-800 border-slate-700 mb-4">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Volume2 className="w-5 h-5 text-emerald-400" />
                <label className="text-white font-semibold">عرض التفسير</label>
              </div>
              <button
                onClick={() => setShowTafsir(!showTafsir)}
                className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors ${
                  showTafsir ? "bg-emerald-600" : "bg-slate-600"
                }`}
              >
                <span
                  className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform ${
                    showTafsir ? "translate-x-7" : "translate-x-1"
                  }`}
                />
              </button>
            </div>
          </CardContent>
        </Card>

        {/* Save Button */}
        <Button
          onClick={handleSavePreferences}
          disabled={updatePreferencesMutation.isPending}
          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3"
        >
          {updatePreferencesMutation.isPending ? "جاري الحفظ..." : "حفظ الإعدادات"}
        </Button>

        {/* About Section */}
        <Card className="bg-slate-800 border-slate-700 mt-8">
          <CardContent className="p-6 text-center">
            <h3 className="text-white font-bold mb-2">عن التطبيق</h3>
            <p className="text-slate-400 text-sm mb-2">
              تطبيق القرآن الكريم على تليجرام
            </p>
            <p className="text-slate-500 text-xs">الإصدار 1.0.0</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
