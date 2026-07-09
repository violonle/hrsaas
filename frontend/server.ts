import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { createProxyMiddleware } from "http-proxy-middleware";

dotenv.config();

const app = express();

const PORT = 3001;


// Lazy initialize Gemini client to be robust and fail-safe
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not defined in the environment secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// Proxy middleware for NestJS API (runs before body parser to avoid breaking POST requests)
const apiProxy = createProxyMiddleware({
  target: "http://127.0.0.1:3000",
  changeOrigin: true,
});

app.use((req, res, next) => {
  // Proxy all /api requests except the local /api/gemini/chat endpoint
  if (req.path.startsWith("/api") && req.path !== "/api/gemini/chat") {
    return apiProxy(req, res, next);
  }
  next();
});


// Body parser - registered AFTER proxy middleware
app.use(express.json());

// Full-stack API routes for the HR Management AI capabilities
app.post("/api/gemini/chat", async (req, res) => {

  try {
    const { action, prompt, positionContext, resumeContext, employeeContext } = req.body;
    const ai = getGeminiClient();

    let systemInstruction = "你是一个极具专业素养的HR管理专家、人力资源总监和心理学顾问。在沟通时保持礼貌、专业、客观、有洞察力的语气，致力于提升组织效率和人才满意度。请使用中文回答。";
    let finalPrompt = prompt;

    if (action === 'match_resume') {
      systemInstruction += " 你现在要执行【智能招聘辅助 - 候选人岗位匹配评估】。根据给定的职位背景与候选人简历，对每个候选人进行深度匹配度打分（满分100分），分析其优缺点，并给出具体的匹配原因。";
      finalPrompt = `
岗位信息:
${JSON.stringify(positionContext, null, 2)}

候选人简历库:
${JSON.stringify(resumeContext, null, 2)}

请对这些候选人进行严格的匹配度排序、打分，列举其技术与业务贴合度、过往大厂背景等优势和短板，并用高水准HR话术输出详细分析。
`;
    } else if (action === 'turnover_predict') {
      systemInstruction += " 你现在要执行【人才分析预测 - 离职风险估算与关怀建议】。分析给定的员工信息（包括薪酬、工龄、履历、绩效），推测其在行业及公司内的离职风险度（高/中/低），详细指出促使其考虑流失的核心痛点（如薪资倒挂、晋升缓慢、长期无薪酬调整等），并给出3条极具可操作性的留存关怀及职业发展建议。";
      finalPrompt = `
当前被评估员工详细档案:
${JSON.stringify(employeeContext, null, 2)}

请基于历史经历、入职时间、绩效与薪酬架构、晋升节奏等，进行全方位的流失风险预测。
`;
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: finalPrompt || "你好！请问有什么我可以帮您的？",
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
      },
    });

    const resultText = response.text || "无法生成有效的AI回复，请稍后再试。";
    res.json({ success: true, answer: resultText });
  } catch (error: any) {
    console.error("Gemini API Error in backend:", error);
    res.status(500).json({
      success: false,
      message: error.message || "服务器内部错误，可能原因为未配置或过期的 GEMINI_API_KEY。"
    });
  }
});

// Serve Vite-generated assets
async function bootstrap() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in DEVELOPMENT mode...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in PRODUCTION mode...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`HR Management server is running on http://0.0.0.0:${PORT}`);
  });
}

bootstrap();
