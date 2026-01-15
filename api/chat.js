// api/chat.js
export default async function handler(req, res) {
  const { prompt } = req.body;
  const apiKey = process.env.GOOGLE_API_KEY; // Vercel 설정에서 넣을 키 이름

  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }]
    })
  });

  const data = await response.json();
  res.status(200).json(data);
}
