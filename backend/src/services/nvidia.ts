import fetch from "node-fetch";

const BASE_URL = "https://integrate.api.nvidia.com/v1";

function getKey(): string {
  const k = process.env.NVIDIA_API_KEY;
  if (!k) throw new Error("NVIDIA_API_KEY not set");
  return k;
}

async function chat(model: string, messages: { role: string; content: string }[]): Promise<string> {
  const res = await fetch(`${BASE_URL}/chat/completions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${getKey()}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model, messages, max_tokens: 4096 }),
  });
  if (!res.ok) throw new Error(`NVIDIA API ${res.status}: ${await res.text()}`);
  const d = (await res.json()) as any;
  return d.choices?.[0]?.message?.content ?? "";
}

export async function convertChartToData(base64Image: string): Promise<string> {
  // Google DePlot - converts chart images to data tables
  const res = await fetch(`${BASE_URL}/chat/completions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${getKey()}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "google/deplot",
      messages: [{ role: "user", content: `Generate underlying data table of the figure below: <img src="data:image/jpeg;base64,${base64Image}" />` }],
      max_tokens: 2048,
    }),
  });
  if (!res.ok) throw new Error(`DePlot ${res.status}`);
  const d = (await res.json()) as any;
  return d.choices?.[0]?.message?.content ?? "";
}

export async function understandChartVisually(base64Image: string): Promise<string> {
  const res = await fetch(`${BASE_URL}/chat/completions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${getKey()}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "meta/llama-3.2-11b-vision-instruct",
      messages: [{
        role: "user",
        content: `Describe what this chart/graph shows: its type, key trends, outliers, and main takeaway. <img src="data:image/jpeg;base64,${base64Image}" />`,
      }],
      max_tokens: 1024,
    }),
  });
  if (!res.ok) throw new Error(`Vision ${res.status}`);
  const d = (await res.json()) as any;
  return d.choices?.[0]?.message?.content ?? "";
}

export async function analyzeExtractedData(dataTable: string, chartDescription: string): Promise<{
  insights: string;
  trends: string[];
  outliers: string[];
  recommendations: string[];
  chartConfig: Record<string, unknown>;
}> {
  const raw = await chat("nvidia/nemotron-3-super-120b-a12b", [
    { role: "system", content: "You are a data analyst expert. Analyze data tables and generate actionable insights. Respond with valid JSON." },
    {
      role: "user",
      content: `Data table:\n${dataTable}\n\nChart description: ${chartDescription}\n\nReturn JSON with: insights (string), trends (string[]), outliers (string[]), recommendations (string[]), chartConfig (recharts-compatible config object with type, data array, xKey, yKey).`,
    },
  ]);
  try { return JSON.parse(raw); }
  catch { return { insights: raw, trends: [], outliers: [], recommendations: [], chartConfig: {} }; }
}

export async function parseDataTableToJson(dataTable: string): Promise<Array<Record<string, unknown>>> {
  const raw = await chat("meta/llama-3.1-70b-instruct", [
    { role: "user", content: `Convert this data table to a JSON array of objects:\n\n${dataTable}\n\nReturn only valid JSON array.` },
  ]);
  try { return JSON.parse(raw); } catch { return []; }
}
