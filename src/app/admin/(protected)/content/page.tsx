"use client";

import { useState, useEffect } from "react";
import axios from "axios";

interface ContentItem {
  id: string;
  key: string;
  value: string;
  type: string;
}

export default function AdminContentPage() {
  const [contents, setContents] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");

  const fetchContents = async () => {
    try {
      const response = await axios.get("/api/admin/content");
      setContents(response.data.data);
    } catch (error) {
      console.error("Error fetching contents:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContents();
  }, []);

  const startEdit = (content: ContentItem) => {
    setEditingKey(content.key);
    setEditValue(content.value);
  };

  const cancelEdit = () => {
    setEditingKey(null);
    setEditValue("");
  };

  const saveContent = async (key: string, type: string) => {
    setSaving(true);
    try {
      await axios.put("/api/admin/content", {
        key,
        value: editValue,
        type,
      });
      fetchContents();
      cancelEdit();
    } catch (error: any) {
      alert(error.response?.data?.error || "Gagal menyimpan");
    } finally {
      setSaving(false);
    }
  };

  const getLabel = (key: string) => {
    const labels: Record<string, string> = {
      hero_title: "Judul Hero",
      hero_subtitle: "Subjudul Hero",
      hero_cta: "Teks Tombol CTA",
      services: "Daftar Layanan",
      testimonials: "Testimoni",
    };
    return labels[key] || key;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Konten Website
        </h1>
        <p className="text-slate-500">Kelola konten halaman landing page</p>
      </div>

      <div className="space-y-4">
        {loading ? (
          <p className="text-center py-8 text-slate-500">Memuat...</p>
        ) : contents.length === 0 ? (
          <p className="text-center py-8 text-slate-500">Belum ada konten</p>
        ) : (
          contents.map((content) => (
            <div
              key={content.id}
              className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6"
            >
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-white">
                    {getLabel(content.key)}
                  </h3>
                  <p className="text-xs text-slate-500">Key: {content.key}</p>
                </div>
                <span className="text-xs px-2 py-1 bg-slate-100 dark:bg-slate-700 rounded text-slate-600 dark:text-slate-300">
                  {content.type}
                </span>
              </div>

              {editingKey === content.key ? (
                <div className="space-y-3">
                  <textarea
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    rows={content.type === "JSON" ? 10 : 3}
                    className="w-full px-4 py-2 rounded-lg bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-900 dark:text-white font-mono text-sm"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => saveContent(content.key, content.type)}
                      disabled={saving}
                      className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark disabled:opacity-50"
                    >
                      {saving ? "Menyimpan..." : "Simpan"}
                    </button>
                    <button
                      onClick={cancelEdit}
                      className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50"
                    >
                      Batal
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                    <pre className="text-sm text-slate-600 dark:text-slate-300 overflow-x-auto whitespace-pre-wrap">
                      {content.type === "JSON"
                        ? content.value.substring(0, 300) + (content.value.length > 300 ? "..." : "")
                        : content.value}
                    </pre>
                  </div>
                  <button
                    onClick={() => startEdit(content)}
                    className="text-sm text-primary hover:underline flex items-center gap-1"
                  >
                    <span className="material-symbols-outlined text-[16px]">edit</span>
                    Edit Konten
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
