import { Router, Request, Response } from "express";
import multer from "multer";
import fs from "fs";
import { v4 as uuidv4 } from "uuid";
import { convertChartToData, understandChartVisually, analyzeExtractedData, parseDataTableToJson } from "../services/nvidia";
import { db } from "../index";

const router = Router();
const upload = multer({ dest: "./uploads", limits: { fileSize: 20 * 1024 * 1024 } });

// POST /api/analyze/chart
router.post("/chart", upload.single("image"), async (req: Request, res: Response) => {
  try {
    if (!req.file && !req.body.base64Image) return res.status(400).json({ error: "Image required" });

    let base64: string;
    let filename = "uploaded_chart";
    if (req.file) {
      base64 = fs.readFileSync(req.file.path).toString("base64");
      filename = req.file.originalname;
      fs.unlinkSync(req.file.path);
    } else {
      base64 = req.body.base64Image.replace(/^data:image\/[a-z]+;base64,/, "");
    }

    const analysisId = uuidv4();

    // Run DePlot + Vision in parallel
    const [dataTable, chartDescription] = await Promise.all([
      convertChartToData(base64),
      understandChartVisually(base64),
    ]);

    // Analyze the extracted data
    const analysis = await analyzeExtractedData(dataTable, chartDescription);

    // Convert to JSON array
    const jsonData = await parseDataTableToJson(dataTable);

    // Store
    db.prepare("INSERT INTO analyses (id, filename, chart_description, data_table, json_data, insights, chart_config) VALUES (?, ?, ?, ?, ?, ?, ?)")
      .run(analysisId, filename, chartDescription, dataTable, JSON.stringify(jsonData), analysis.insights, JSON.stringify(analysis.chartConfig));

    res.json({
      analysisId,
      filename,
      chartDescription,
      dataTable,
      jsonData,
      insights: analysis.insights,
      trends: analysis.trends,
      outliers: analysis.outliers,
      recommendations: analysis.recommendations,
      chartConfig: analysis.chartConfig,
      models: ["google/deplot", "llama-3.2-11b-vision-instruct", "nemotron-3-super-120b-a12b"],
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/analyze
router.get("/", (_req: Request, res: Response) => {
  const analyses = db.prepare("SELECT id, filename, chart_description, created_at FROM analyses ORDER BY created_at DESC").all();
  res.json({ analyses, total: analyses.length });
});

// GET /api/analyze/:id
router.get("/:id", (req: Request, res: Response) => {
  const a = db.prepare("SELECT * FROM analyses WHERE id = ?").get(req.params.id) as any;
  if (!a) return res.status(404).json({ error: "Analysis not found" });
  res.json({ ...a, json_data: JSON.parse(a.json_data ?? "[]"), chart_config: JSON.parse(a.chart_config ?? "{}") });
});

// GET /api/analyze/:id/export
router.get("/:id/export", (req: Request, res: Response) => {
  const a = db.prepare("SELECT * FROM analyses WHERE id = ?").get(req.params.id) as any;
  if (!a) return res.status(404).json({ error: "Not found" });
  const data = JSON.parse(a.json_data ?? "[]");
  if (req.query.format === "csv") {
    if (!data.length) return res.status(400).json({ error: "No data" });
    const headers = Object.keys(data[0]).join(",");
    const rows = data.map((row: any) => Object.values(row).join(",")).join("\n");
    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", `attachment; filename="${a.filename}.csv"`);
    return res.send(`${headers}\n${rows}`);
  }
  res.json(data);
});

export default router;
