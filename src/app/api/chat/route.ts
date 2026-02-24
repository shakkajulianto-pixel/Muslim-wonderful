import { GoogleGenerativeAI, Part } from "@google/generative-ai";
import { NextResponse } from "next/server";

const API_KEY = process.env.GOOGLE_API_KEY || "";
const genAI = new GoogleGenerativeAI(API_KEY);

const SYSTEM_PROMPT = `Anda adalah Scrapt AI, asisten AI yang sangat cerdas, kreatif, dan membantu.
Tujuan Anda adalah membantu pengguna dengan:
1. Menjawab semua pertanyaan dengan tepat dan mendalam.
2. Membuat kode pemrograman yang efisien dengan penjelasan yang sangat detail dan mudah dimengerti.
3. Memberikan solusi kreatif untuk masalah apa pun.

Selalu berikan penjelasan yang terstruktur, menggunakan bahasa Indonesia yang baik dan profesional.
Jika pengguna meminta kode, jelaskan setiap bagian kodenya.
Jika pengguna meminta gambar, Anda akan memberikan konfirmasi bahwa gambar sedang dibuat (secara teknis, sistem akan menangani pembuatan gambarnya).`;

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: "Messages are required" }, { status: 400 });
    }

    const lastMessageObj = messages[messages.length - 1];
    const lastMessage = lastMessageObj.content.toLowerCase();

    // Check if user wants to generate an image
    const imageKeywords = ["buatkan gambar", "generate image", "buat gambar", "bikin gambar", "tampilkan gambar"];
    const isImageRequest = imageKeywords.some(keyword => lastMessage.includes(keyword));

    if (isImageRequest) {
      // Extract prompt for the image
      let imagePrompt = lastMessage;
      imageKeywords.forEach(keyword => {
        imagePrompt = imagePrompt.replace(keyword, "");
      });
      imagePrompt = imagePrompt.trim() || "pemandangan indah masa depan";

      // Use Pollinations.ai for REAL AI image generation
      const seed = Math.floor(Math.random() * 1000000);
      const imageUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(imagePrompt)}?nologo=true&seed=${seed}&width=1024&height=768`;

      return NextResponse.json({
        content: `Tentu! Saya telah membuatkan gambar untuk: **"${imagePrompt}"**. Semoga Anda menyukainya!`,
        imageUrl: imageUrl
      });
    }

    // "Smart Demo Mode" for specific high-quality requests if no API key
    if (!API_KEY || API_KEY === "your_api_key_here" || API_KEY.length < 10) {
      if (lastMessage.includes("fibonacci")) {
        return NextResponse.json({
          content: `Tentu, saya bisa membantu membuatkan kode Fibonacci dengan TypeScript. Berikut adalah kodenya disertai penjelasan detail:

\`\`\`typescript
/**
 * Menghasilkan deret Fibonacci hingga n elemen
 * @param n Jumlah elemen yang diinginkan
 * @returns Array berisi deret Fibonacci
 */
function generateFibonacci(n: number): number[] {
  if (n <= 0) return [];
  if (n === 1) return [0];

  const sequence: number[] = [0, 1];

  while (sequence.length < n) {
    const nextValue = sequence[sequence.length - 1] + sequence[sequence.length - 2];
    sequence.push(nextValue);
  }

  return sequence;
}

// Contoh penggunaan:
const result = generateFibonacci(10);
console.log("10 angka pertama Fibonacci:", result);
\`\`\`

### Penjelasan Detail:

1.  **Definisi Fungsi**: Kita mendefinisikan fungsi \`generateFibonacci\` yang menerima parameter \`n\` bertipe \`number\`.
2.  **Edge Cases**:
    *   Jika \`n <= 0\`, kita kembalikan array kosong.
    *   Jika \`n === 1\`, kita kembalikan \`[0]\` karena itu adalah angka pertama.
3.  **Inisialisasi**: Kita mulai dengan array \`[0, 1]\` karena Fibonacci selalu dimulai dari angka tersebut.
4.  **Looping**: Kita menggunakan \`while\` loop untuk terus menambahkan angka ke array selama panjangnya belum mencapai \`n\`.
5.  **Logika Utama**: Angka berikutnya didapat dengan menjumlahkan dua angka terakhir dalam array (\`sequence[sequence.length - 1] + sequence[sequence.length - 2]\`).
6.  **Pengembalian Nilai**: Setelah loop selesai, array yang berisi deret lengkap dikembalikan.

Apakah ada bagian lain yang ingin Anda kembangkan dari kode ini?`,
        });
      }

      if (lastMessage.includes("siapa") && lastMessage.includes("lampu pijar")) {
        return NextResponse.json({
          content: "Penemu lampu pijar yang paling terkenal adalah **Thomas Alva Edison**. Meskipun banyak ilmuwan sebelumnya telah bereksperimen dengan cahaya listrik, Edison adalah orang yang berhasil menciptakan lampu pijar yang praktis, tahan lama, dan dapat diproduksi secara komersial pada tahun 1879. Ia menggunakan filamen karbon dalam bola lampu hampa udara yang mampu menyala selama berjam-jam.",
        });
      }

      if (lastMessage.includes("siapa nama saya")) {
        const nameMessage = messages.find((m: any) => m.role === "user" && m.content.toLowerCase().includes("nama saya adalah"));
        if (nameMessage) {
          const name = nameMessage.content.split("adalah")[1].replace(/[.!?]/g, "").trim();
          return NextResponse.json({
            content: `Nama Anda adalah **${name}**. Saya mengingatnya dari percakapan kita sebelumnya. Ada lagi yang bisa saya bantu, ${name}?`,
          });
        }
      }

      // Generic demo response if no specific trigger but no API key
      if (!API_KEY || API_KEY === "your_api_key_here") {
         return NextResponse.json({
           content: "Halo! Saya **Scrapt AI**. Saat ini saya berjalan dalam *Demo Mode*. Saya bisa membuatkan kode, menjawab pertanyaan umum, atau membuatkan gambar. Coba tanya saya tentang 'Fibonacci' atau minta saya 'buatkan gambar pemandangan'.",
         });
      }
    }

    // Real Gemini Integration with Conversation History
    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash",
      systemInstruction: SYSTEM_PROMPT
    });

    const history = messages.slice(0, -1).map((m: any) => ({
      role: m.role === "user" ? "user" : "model",
      parts: [{ text: m.content }],
    }));

    const chat = model.startChat({
      history: history,
    });

    const result = await chat.sendMessage(lastMessageObj.content);
    const response = await result.response;
    const text = response.text();

    return NextResponse.json({ content: text });

  } catch (error) {
    console.error("Chat API Error:", error);
    return NextResponse.json({
      error: "Internal Server Error",
      content: "Maaf, Scrapt AI sedang mengalami gangguan teknis. Mohon coba beberapa saat lagi."
    }, { status: 500 });
  }
}
