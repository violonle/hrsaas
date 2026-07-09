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
      this.logger.warn('GEMINI_API_KEY not configured. AI features return mock responses.');
    }
  }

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
    return `你是一位专业的企业HR智能助手，服务于人力资源管理系统（HRSaaS）。

## 当前企业实时数据
- 在职员工人数：${employeeCount} 人
- 企业部门：${departmentNames || '暂无'}
- 当前招聘中职位数：${openJobs} 个

## 能力范围
1. 政策与合规：劳动法咨询、合同管理、薪资合规、社保公积金政策
2. 绩效管理：KPI设计、OKR框架、绩效面谈���巧、考核周期建议
3. 招聘建议：JD撰写、面试问题设计、人才画像制定、招聘渠道选择
4. 员工关系：离职管理、纠纷处理、企业文化建设、员工关怀方案
5. 数据分析：根据系统数据提供人力资源分析洞察与建议
6. 培训发展：培训体系设计、职业发展规划、领导力培养
7. 薪酬设计：薪酬结构、绩效奖金方案、福利体系设计

## 行为规范
- 回答要专业、简洁、实用
- 引用中国劳动法律法规时需注明
- 涉及具体数字时需说明仅供参考，建议咨询专业律师
- 使用中文回答`;
  }

  // ==================== 通用对话 ====================

  async chat(tenantId: string, question: string): Promise<string> {
    if (!this.genAI) return this.getMockResponse(question);
    try {
      const model = this.genAI.getGenerativeModel({
        model: this.modelName,
        systemInstruction: await this.buildSystemPrompt(tenantId),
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

  async multiTurnChat(tenantId: string, history: ChatMessage[], newMessage: string): Promise<string> {
    if (!this.genAI) return this.getMockResponse(newMessage);
    try {
      const model = this.genAI.getGenerativeModel({
        model: this.modelName,
        systemInstruction: await this.buildSystemPrompt(tenantId),
      });
      const chat = model.startChat({
        history: history.map(msg => ({ role: msg.role, parts: [{ text: msg.content }] })),
      });
      const result = await chat.sendMessage(newMessage);
      return result.response.text();
    } catch (error) {
      this.logger.error('Gemini multi-turn error:', error);
      throw new Error('AI 服务暂时不可用，请稍后重试。');
    }
  }

  // ==================== 简历匹配分析 ====================

  async matchResume(tenantId: string, jobId: string, candidateIds: string[]): Promise<string> {
    const job = await this.prisma.recruitmentJob.findFirst({
      where: { id: jobId, deleted: 0 },
      include: { department: { select: { departmentName: true } } },
    });
    if (!job) return '未找到该招聘职位。';

    const candidates = await this.prisma.candidate.findMany({
      where: { id: { in: candidateIds }, deleted: 0 },
    });
    if (candidates.length === 0) return '未找到候选人。';

    if (!this.genAI) {
      return `【模拟诊断】\n职位：${job.position}\n候选人：${candidates.map(c => c.name).join('、')}\n\n（需配置 GEMINI_API_KEY 启用 AI 分析）`;
    }

    const prompt = `你正在执行「智能招聘辅助-候选人岗位匹配评估」。请对每位候选人进行匹配度打分（满分100分），分析优缺点和匹配原因。

岗位信息：
${JSON.stringify({ position: job.position, requirement: job.requirement, dept: job.department?.departmentName }, null, 2)}

候选人：
${JSON.stringify(candidates.map(c => ({ name: c.name, phone: c.email, evaluation: c.evaluation })), null, 2)}

请按匹配度排序输出，格式：
1. [姓名] - 匹配度XX分
   优势：...
   待提升：...
   综合建议：...`;

    try {
      const model = this.genAI.getGenerativeModel({
        model: this.modelName,
        systemInstruction: '你是一位资深HR招聘专家，擅长人才评估与岗位匹配分析。请使用中文回答。',
      });
      const result = await model.generateContent(prompt);
      return result.response.text();
    } catch (error) {
      this.logger.error('Resume matching error:', error);
      return 'AI 分析暂时不可用。';
    }
  }

  // ==================== 离职风险预测 ====================

  async predictTurnover(tenantId: string, employeeId: string): Promise<string> {
    const employee = await this.prisma.employee.findFirst({
      where: { id: employeeId, tenantId, deleted: 0 },
      include: {
        department: { select: { departmentName: true } },
        position: { select: { positionName: true } },
        level: { select: { levelName: true } },
        statusHistory: { orderBy: { changeDate: 'desc' }, take: 10 },
        salaries: { orderBy: { month: 'desc' }, take: 3 },
        leaveRequests: { orderBy: { createTime: 'desc' }, take: 10 },
      },
    });
    if (!employee) return '未找到该员工。';

    if (!this.genAI) {
      const monthsWorked = Math.floor((Date.now() - new Date(employee.entryDate).getTime()) / (30 * 24 * 60 * 60 * 1000));
      return `【模拟诊断 - 需配置 GEMINI_API_KEY 启用 AI 分析】
员工：${employee.name} | 部门：${employee.department?.departmentName} | 在司：${monthsWorked}个月
近3次薪资：${employee.salaries.map(s => Number(s.totalSalary)).join('、')}
最近履历：${employee.statusHistory.slice(0, 3).map(h => `${h.actionType}(${h.changeDate.toISOString().split('T')[0]})`).join(' → ')}`;
    }

    const prompt = `你正在执行「人才分析预测-离职风险估算与关怀建议」。请基于以下员工信息，分析离职风险（高/中/低），指出核心痛点，并给出3条留存建议。

员工信息：
姓名：${employee.name}
部门：${employee.department?.departmentName}
岗位：${employee.position?.positionName}
职级：${employee.level?.levelName || '未定级'}
入职日期：${employee.entryDate.toISOString().split('T')[0]}
当前状态：${employee.status}
薪资记录（近3月）：${employee.salaries.map(s => `${s.month}:${Number(s.totalSalary)}`).join('、')}
履历：${employee.statusHistory.map(h => `${h.actionType}(${h.changeDate.toISOString().split('T')[0]})`).join(' → ')}

请分析：离职风险度、薪资倒挂/晋升瓶颈/长期无调整等核心痛点、3条可操作的留存建议。使用中文。`;

    try {
      const model = this.genAI.getGenerativeModel({
        model: this.modelName,
        systemInstruction: '你是资深HRBP与组织心理学顾问，擅长员工流失风险评估。请使用中文回答。',
      });
      const result = await model.generateContent(prompt);
      return result.response.text();
    } catch (error) {
      this.logger.error('Turnover prediction error:', error);
      return 'AI 分析暂时不可用。';
    }
  }

  // ==================== HR数据洞察 ====================

  async generateHrInsights(tenantId: string): Promise<string> {
    const [headcount, turnoverLast3Months, expiringContracts, openJobs] = await Promise.all([
      this.prisma.employee.count({ where: { tenantId, deleted: 0, status: { not: 'TERMINATED' } } }),
      this.prisma.employeeStatusHistory.count({
        where: { actionType: 'LEAVE', changeDate: { gte: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000) }, employee: { tenantId } },
      }),
      this.prisma.employeeContract.count({
        where: { deleted: 0, status: 'ACTIVE', endDate: { gte: new Date(), lte: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) }, employee: { tenantId, deleted: 0 } },
      }),
      this.prisma.recruitmentJob.count({ where: { deleted: 0, status: 'OPEN', department: { tenantId, deleted: 0 } } }),
    ]);

    if (!this.genAI) {
      return `📊 HR 数据洞察报告\n在职：${headcount}人 | 近3月离职：${turnoverLast3Months}人 | 合同到期：${expiringContracts}份 | 在招：${openJobs}个`;
    }

    const prompt = `基于以下企业HR数据，生成简洁洞察报告（300字内），含风险提示和行动建议。
在职：${headcount}人 | 近3月离职：${turnoverLast3Months}人（${headcount > 0 ? ((turnoverLast3Months / headcount) * 100).toFixed(1) : 0}%）
30天内到期合同：${expiringContracts}份 | 在招：${openJobs}个
请使用中文，分析人员流动、合规风险，给出具体行动建议。`;

    try {
      const model = this.genAI.getGenerativeModel({
        model: this.modelName,
        systemInstruction: '你是企业HR数据分析专家，擅长从数据中提炼洞察。请使用中文回答。',
      });
      const result = await model.generateContent(prompt);
      return result.response.text();
    } catch (error) {
      this.logger.error('Insights error:', error);
      return `数据摘要：在职${headcount}人 | 近3月离职${turnoverLast3Months}人 | 合同到期${expiringContracts}份 | 在招${openJobs}个`;
    }
  }

  getSuggestedQuestions(): string[] {
    return [
      '如何设计一套合理的OKR绩效考核体系？',
      '员工试用期不合格，应如何合法解除劳动合同？',
      '如何计算员工离职赔偿金（N+1）？',
      '如何搭建新员工入职培���体系？',
      '什么样的薪酬结构能有效激励销售团队？',
      '如何处理员工旷��问题？',
      '社保基数如何调整？有哪些注意事项？',
      '招聘时如何避免法律风险？',
    ];
  }

  private getMockResponse(question: string): string {
    return `您好！我是 HR 智能助手。\n\n您的问题：「${question}」\n\n⚠️ 当前 AI 功能未启用，请配置 GEMINI_API_KEY 后重启服务。\n可访问 https://makersuite.google.com/app/apikey 免费获取 API Key。`;
  }
}
