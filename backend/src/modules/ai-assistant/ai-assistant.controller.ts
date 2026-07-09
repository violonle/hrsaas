import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { AiAssistantService, ChatMessage } from './ai-assistant.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtPayload } from '../auth/interfaces/jwt-payload.interface';

@Controller('ai')
@UseGuards(JwtAuthGuard)
export class AiAssistantController {
  constructor(private readonly aiService: AiAssistantService) {}

  /**
   * 单轮对话
   * POST /api/ai/chat
   * Body: { question: string }
   */
  @Post('chat')
  async chat(
    @CurrentUser() user: JwtPayload,
    @Body('question') question: string,
  ) {
    const answer = await this.aiService.chat(user.tenantId, question);
    return { question, answer };
  }

  /**
   * 多轮对话（带上下文）
   * POST /api/ai/chat/session
   * Body: { history: ChatMessage[], message: string }
   */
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

  /**
   * 获取 AI 生成的 HR 数据洞察报告
   * GET /api/ai/insights
   */
  @Get('insights')
  async getInsights(@CurrentUser() user: JwtPayload) {
    const insights = await this.aiService.generateHrInsights(user.tenantId);
    return { insights };
  }

  /**
   * 获取推荐问题列表
   * GET /api/ai/suggested-questions
   */
  @Get('suggested-questions')
  getSuggestedQuestions() {
    return { questions: this.aiService.getSuggestedQuestions() };
  }
}
