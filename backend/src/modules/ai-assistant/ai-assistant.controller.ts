import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { AiAssistantService, ChatMessage } from './ai-assistant.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtPayload } from '../auth/interfaces/jwt-payload.interface';

@Controller('ai')
@UseGuards(JwtAuthGuard)
export class AiAssistantController {
  constructor(private readonly aiService: AiAssistantService) {}

  /** POST /api/ai/chat - 单轮对话 */
  @Post('chat')
  async chat(@CurrentUser() user: JwtPayload, @Body('question') question: string) {
    const answer = await this.aiService.chat(user.tenantId, question);
    return { question, answer };
  }

  /** POST /api/ai/chat/session - 多轮对话 */
  @Post('chat/session')
  async multiTurnChat(
    @CurrentUser() user: JwtPayload,
    @Body('history') history: ChatMessage[],
    @Body('message') message: string,
  ) {
    const answer = await this.aiService.multiTurnChat(user.tenantId, history || [], message);
    return {
      message,
      answer,
      history: [...(history || []), { role: 'user', content: message }, { role: 'model', content: answer }],
    };
  }

  /** POST /api/ai/match-resume - 简历匹配分析 */
  @Post('match-resume')
  async matchResume(
    @CurrentUser() user: JwtPayload,
    @Body('jobId') jobId: string,
    @Body('candidateIds') candidateIds: string[],
  ) {
    const result = await this.aiService.matchResume(user.tenantId, jobId, candidateIds || []);
    return { result };
  }

  /** POST /api/ai/predict-turnover - 离职风险预测 */
  @Post('predict-turnover')
  async predictTurnover(
    @CurrentUser() user: JwtPayload,
    @Body('employeeId') employeeId: string,
  ) {
    const result = await this.aiService.predictTurnover(user.tenantId, employeeId);
    return { result };
  }

  /** GET /api/ai/insights - HR数据洞察 */
  @Get('insights')
  async getInsights(@CurrentUser() user: JwtPayload) {
    const insights = await this.aiService.generateHrInsights(user.tenantId);
    return { insights };
  }

  /** GET /api/ai/suggested-questions - 推荐问题 */
  @Get('suggested-questions')
  getSuggestedQuestions() {
    return { questions: this.aiService.getSuggestedQuestions() };
  }
}
