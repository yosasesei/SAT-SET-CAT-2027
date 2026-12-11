import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const isProduction = process.env.NODE_ENV === 'production';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY belum dikonfigurasi pada Secrets / environment server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

interface ChatTurn {
  role: 'user' | 'assistant';
  text: string;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  const port = Number(process.env.PORT) || 3000;

  // API: Penjelasan mendalam & tanya-jawab lanjutan soal CPNS HOTS
  app.post('/api/gemini/explain', async (req, res) => {
    try {
      const {
        pertanyaan,
        kategori,
        subMateri,
        opsi,
        kunci,
        pembahasan,
        pertanyaanTambahan,
        chatHistory,
      } = req.body as {
        pertanyaan?: string;
        kategori?: string;
        subMateri?: string;
        opsi?: Array<{ kode: string; teks: string; skor: number }>;
        kunci?: string;
        pembahasan?: string;
        pertanyaanTambahan?: string;
        chatHistory?: ChatTurn[];
      };

      if (!pertanyaan) {
        return res.status(400).json({ error: 'Pertanyaan soal wajib disertakan.' });
      }

      const ai = getAiClient();

      const opsiRingkas = Array.isArray(opsi)
        ? opsi.map((o) => `${o.kode}. ${o.teks} (skor: ${o.skor})`).join('\n')
        : '';

      const historyText = Array.isArray(chatHistory) && chatHistory.length > 0
        ? `\nRiwayat Diskusi Sebelumnya:\n${chatHistory
            .slice(-6)
            .map((m) => `${m.role === 'user' ? 'Peserta' : 'Tutor AI'}: ${m.text}`)
            .join('\n')}\n`
        : '';

      const prompt = pertanyaanTambahan?.trim()
        ? `Konteks Soal CPNS (${kategori ?? 'SKD'} - ${subMateri ?? 'Umum'}):
Pertanyaan: ${pertanyaan}
Pilihan Opsi:
${opsiRingkas}
Kunci Optimal: ${kunci ?? '-'}
Pembahasan Dasar: ${pembahasan ?? '-'}
${historyText}
Pertanyaan Tambahan Peserta:
"${pertanyaanTambahan.trim()}"

Jawab pertanyaan tambahan peserta secara langsung, jelas, akurat, dan praktis dalam bahasa Indonesia tanpa bertele-tele.`
        : `Anda adalah Tutor Senior SKD CPNS HOTS. Berikan pembahasan terstruktur untuk soal berikut:
Kategori: ${kategori ?? 'SKD'} (${subMateri ?? 'Umum'})
Pertanyaan: ${pertanyaan}
Pilihan Opsi:
${opsiRingkas}
Kunci Optimal: ${kunci ?? '-'}
Pembahasan Dasar: ${pembahasan ?? '-'}

Susun jawaban dalam bagian singkat yang mudah dipindai:
1. Konsep Inti / Kisi-Kisi BKN
2. Langkah Penyelesaian & Trik Cepat
3. Analisis Opsi Pengecoh (mengapa opsi lain kurang tepat atau berbobot lebih rendah)
4. Tips Menghindari Jebakan Soal Serupa`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'Anda adalah instruktur utama persiapan SKD CPNS HOTS sesuai KepmenPAN-RB 321/2024. Berikan penjelasan yang presisi, hangat, dan mudah dipahami.',
        },
      });

      return res.json({ explanation: response.text ?? 'Tidak dapat menghasilkan penjelasan AI.' });
    } catch (err) {
      console.error('Gemini explain error:', err);
      const msg = err instanceof Error ? err.message : 'Terjadi kesalahan saat memanggil Gemini API.';
      return res.status(500).json({ error: msg });
    }
  });

  // API: Membuat soal latihan tambahan HOTS sesuai topik & instruksi user
  app.post('/api/gemini/generate', async (req, res) => {
    try {
      const { kategori, subMateri, catatanTambahan } = req.body as {
        kategori?: string;
        subMateri?: string;
        catatanTambahan?: string;
      };

      const targetKategori =
        kategori === 'TWK' || kategori === 'TIU' || kategori === 'TKP' ? kategori : 'TIU';
      const targetSub = (subMateri ?? '').trim() || 'Penalaran Analitis & Silogisme';
      const extraNote = (catatanTambahan ?? '').trim();

      const ai = getAiClient();

      const prompt = `Buatkan 1 butir soal latihan baru SKD CPNS HOTS kategori ${targetKategori} dengan sub-materi "${targetSub}".
${extraNote ? `Permintaan tambahan dari peserta: "${extraNote}".` : ''}
Aturan wajib:
- Standar HOTS BKN terbaru (KepmenPAN-RB 321/2024) yang menuntut penalaran tingkat tinggi.
- Sertakan tepat 5 pilihan opsi dengan kode A, B, C, D, dan E.
- Untuk TWK dan TIU: tepat 1 jawaban benar dengan skor 5 dan 4 opsi lainnya dengan skor 0.
- Untuk TKP: setiap opsi A sampai E harus memiliki skor unik 1, 2, 3, 4, dan 5 (total 15), dengan kunci menunjuk opsi berskor 5.
- Sertakan pembahasan lengkap beserta alasan pemilihan kunci dan analisis pengecoh.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              kategori: { type: Type.STRING, description: 'TWK, TIU, atau TKP' },
              subMateri: { type: Type.STRING },
              topik: { type: Type.STRING },
              pertanyaan: { type: Type.STRING },
              opsi: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    kode: { type: Type.STRING, description: 'A, B, C, D, atau E' },
                    teks: { type: Type.STRING },
                    skor: {
                      type: Type.INTEGER,
                      description: 'Untuk TWK/TIU: 5 jika benar, 0 jika salah. Untuk TKP: bobot 1 sampai 5',
                    },
                  },
                },
              },
              kunci: { type: Type.STRING, description: 'A, B, C, D, atau E' },
              pembahasan: { type: Type.STRING },
            },
          },
        },
      });

      const jsonStr = (response.text ?? '{}').trim();
      const parsed = JSON.parse(jsonStr) as Record<string, unknown>;

      const normalized = {
        id: typeof parsed.id === 'string' && parsed.id ? parsed.id : `AI-${Date.now()}`,
        kategori: targetKategori,
        subMateri: typeof parsed.subMateri === 'string' && parsed.subMateri ? parsed.subMateri : targetSub,
        topik: typeof parsed.topik === 'string' && parsed.topik ? parsed.topik : targetSub,
        tingkat: 'HOTS' as const,
        pertanyaan: typeof parsed.pertanyaan === 'string' ? parsed.pertanyaan : '',
        opsi: Array.isArray(parsed.opsi) ? parsed.opsi : [],
        kunci: typeof parsed.kunci === 'string' ? parsed.kunci : 'A',
        pembahasan: typeof parsed.pembahasan === 'string' ? parsed.pembahasan : '',
      };

      return res.json(normalized);
    } catch (err) {
      console.error('Gemini generate question error:', err);
      const msg = err instanceof Error ? err.message : 'Terjadi kesalahan saat menghasilkan soal dengan AI.';
      return res.status(500).json({ error: msg });
    }
  });

  // Vite integration for development or static serving in production
  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`SAT-SET-CAT server running on http://0.0.0.0:${port}`);
  });
}

void startServer();
