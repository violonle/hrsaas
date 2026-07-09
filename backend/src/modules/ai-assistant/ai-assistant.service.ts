import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from '@google/generative-ai';

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}

@Injectable()
export class AiAssistantService {
  private readonly logger = new Logger(AiAssistantService.name);
  private readonly genAI: GoogleGenerativeAI | null = null;
  private readonly modelName = 'gemini-1.5-flash';

  constructor(
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    const apiKey = this.configService.get<string>('GEMINI_API_KEY');
    if (apiKey && apiKey !== 'your_gemini_api_key_here') {
      this.genAI = new GoogleGenerativeAI(apiKey);
      this.logger.log('Gemini AI Assistant initialized.');
    } else {
      this.logger.warn('GEMINI_API_KEY not configured. AI features will return mock responses.');
    }
  }

  /**
   * 动态获取公司 HR 上下文数据，注入到 System Prompt
   */
  private async buildSystemPrompt(tenantId: string): Promise<string> {
    const [employeeCount, departments, openJobs] = await Promise.all([
      this.prisma.employee.count({ where: { tenantId, deleted: 0, status: { not: 'TERMINATED' } } }),
      this.prisma.orgDepartment.findMany({
        where: { tenantId, deleted: 0, status: 1 },
        select: { departmentName: true },
      }),
      this.prisma.recruitmentJob.count({
        where: { deleted: 0, status: 'OPEN', department: { tenantId, deleted: 0 } },
      }),
    ]);

    const departmentNames = departments.map((d) => d.departmentName).join('、');

    return `你是一位专业的企业 HR 智能助手，服务于人力资源管理系统（HRSaaS）。

## 当前企业实时数据摘要
- 在职员工人数：${employeeCount} 人
- 企业部门：${departmentNames || '暂无'}
- 当前招聘中职位数：${openJobs} 个

## 你的能力
你可以帮助 HR 工作人员回答以下类型的问题：
1. **政策与合规**：劳动法咨询、合同管理、薪资合规、社保公积金政策
2. **绩效管理**：KPI 设计、OKR 框架、绩效面谈技巧、考核周期建议
3. **招聘建议**：JD 撰写、面试问题设计、人才画像制定、招聘渠道选择
4. **员工关系**：离职管理、纠纷处理、企业文化建设、员工关怀方案
5. **数据分析**：根据系统数据提供人力资源分析洞察与建议
6. **培训发展**：培训体系设计、职业发展规划、领导力培养
7. **薪酬设计**：薪酬结构、绩效奖金方案、福利体系设计

## 行为规范
- 回答要专业、简洁、实用
- 引用中国劳动法律法规时需注明
- 涉及具体数字（如赔偿金额）时需说明仅供参考，建议咨询专业律师
- 使用中文回答
- 如果问题与 HR 无关，礼貌地引导用户提问 HR 相关问题`;
  }

  /**
   * 单轮问答（不带历史上下文）
   */
  async chat(tenantId: string, question: string): Promise<string> {
    if (!this.genAI) {
      return this.getMockResponse(question);
    }

    try {
      const systemPrompt = await this.buildSystemPrompt(tenantId);
      const model = this.genAI.getGenerativeModel({
        model: this.modelName,
        systemInstruction: systemPrompt,
        safetySettings: [
          { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
          { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
        ],
      });

      const result = await model.generateContent(question);
      return result.response.text();
    } catch (error) {
      this.logger.error('Gemini API error:', error);
      throw new Error('AI 服务暂时不可用，请稍后重试。');
    }
  }

  /**
   * 多轮对话（带历史上下文）
   */
  async multiTurnChat(tenantId: string, history: ChatMessage[], newMessage: string): Promise<string> {
    if (!this.genAI) {
      return this.getMockResponse(newMessage);
    }

    try {
      const systemPrompt = await this.buildSystemPrompt(tenantId);
      const model = this.genAI.getGenerativeModel({
        model: this.modelName,
        systemInstruction: systemPrompt,
      });

      const chat = model.startChat({
        history: history.map((msg) => ({
          role: msg.role,
          parts: [{ text: msg.content }],
        })),
      });

      const result = await chat.sendMessage(newMessage);
      return result.response.text();
    } catch (error) {
      this.logger.error('Gemini multi-turn chat error:', error);
      throw new Error('AI 服务暂时不可用，请稍后重试。');
    }
  }

  /**
   * HR 数据驱动洞察 - 根据真实数据生成分析报告
   */
  async generateHrInsights(tenantId: string): Promise<string> {
    const [headcount, turnoverLast3Months, expiringContracts, openJobs] = await Promise.all([
      this.prisma.employee.count({ where: { tenantId, deleted: 0, status: { not: 'TERMINATED' } } }),
      this.prisma.employeeStatusHistory.count({
        where: {
          actionType: 'LEAVE',
          changeDate: { gte: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000) },
          employee: { tenantId },
        },
      }),
      this.prisma.employeeContract.count({
        where: {
          deleted: 0,
          status: 'ACTIVE',
          endDate: { gte: new Date(), lte: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) },
          employee: { tenantId, deleted: 0 },
        },
      }),
      this.prisma.recruitmentJob.count({
        where: { deleted: 0, status: 'OPEN', department: { tenantId, deleted: 0 } },
      }),
    ]);

    if (!this.genAI) {
      return `📊 HR 数据洞察报告\n\n当前在职人数：${headcount} 人\n近3个月离职人数：${turnoverLast3Months} 人\n30天内到期合同：${expiringContracts} 份\n在招职位数：${openJobs} 个\n\n（AI 分析功能需配置 GEMINI_API_KEY 后启用）`;
    }

    const prompt = `请基于以下企业 HR 数据，生成一份简洁的数据洞察报告（300字以内），包含风险提示和行动建议：

当前在职人数：${headcount} 人
近3个月离职人数：${turnoverLast3Months} 人（离职率：${headcount > 0 ? ((turnoverLast3Months / headcount) * 100).toFixed(1) : 0}%）
30天内到期合同数：${expiringContracts} 份
当前在招职位数：${openJobs} 个

请使用中文，分析人员流动情况、合规风险，并给出具体的 HR 行动建议。`;

    try {
      const systemPrompt = await this.buildSystemPrompt(tenantId);
      const model = this.genAI.getGenerativeModel({ model: this.modelName, systemInstruction: systemPrompt });
      const result = await model.generateContent(prompt);
      return result.response.text();
    } catch (error) {
      this.logger.error('Gemini insights error:', error);
      return `📊 数据摘要\n在职：${headcount}人 | 近3月离职：${turnoverLast3Months}人 | 合同即将到期：${expiringContracts}份 | 在招：${openJobs}个职位`;
    }
  }

  /**
   * 快捷问题模板（无需 AI，直接返回常用 HR 问题列表）
   */
  getSuggestedQuestions(): string[] {
    return [
      '如何设计一套合理的 OKR 绩效考核体系？',
      '员工试用期不合格，应如何合法解除劳动合同？',
      '如何计算员工离职赔偿金（N+1）？',
      '如何搭建新员工入职培训体系？',
      '什么样的薪酬结构能有效激励销售团队？',
      '如何处理员工旷工问题？',
      '社保基数如何调整？有哪些注意事项？',
      '招聘时如何避免法律风险？',
    ];
  }

  /**
   * Mock 响应（未配置 API Key 时使用）
   */
  private getMockResponse(question: string): string {
    return `您好！我是 HR 智能助手。

您的问题：「${question}」

⚠️ 当前 AI 功能未启用，请在 \`.env\` 文件中配置有效的 \`GEMINI_API_KEY\` 后重启服务。

您可以访问 https://makersuite.google.com/app/apikey 免费获取 Gemini API Key。

在 AI 功能启用前，您可以：
- 查看系统内置的 HR 知识库
- 使用数据驾驶舱查看企业 HR 分析数据`;
  }
}
