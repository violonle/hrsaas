import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { OffersService } from './offers.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtPayload } from '../auth/interfaces/jwt-payload.interface';
import {
  CreateOfferDto,
  UpdateOfferDto,
  QueryOfferDto,
  CreateInterviewDto,
  UpdateInterviewDto,
} from './dto/offer.dto';

@Controller('offers')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class OffersController {
  constructor(private readonly offersService: OffersService) {}

  @Get()
  @RequirePermissions('recruitment:read')
  findAll(@Query() query: QueryOfferDto) {
    return this.offersService.findOffers(query);
  }

  @Get(':id')
  @RequirePermissions('recruitment:read')
  findOne(@Param('id') id: string) {
    return this.offersService.findOneOffer(id);
  }

  @Post()
  @RequirePermissions('recruitment:write')
  create(@Body() dto: CreateOfferDto, @CurrentUser() user: JwtPayload) {
    return this.offersService.createOffer(dto, user.sub);
  }

  @Put(':id')
  @RequirePermissions('recruitment:write')
  update(@Param('id') id: string, @Body() dto: UpdateOfferDto) {
    return this.offersService.updateOffer(id, dto);
  }

  @Put(':id/submit')
  @RequirePermissions('recruitment:write')
  submitForApproval(@Param('id') id: string) {
    return this.offersService.submitForApproval(id);
  }

  @Put(':id/send')
  @RequirePermissions('recruitment:write')
  send(@Param('id') id: string) {
    return this.offersService.sendOffer(id);
  }

  @Put(':id/accept')
  @RequirePermissions('recruitment:write')
  accept(@Param('id') id: string) {
    return this.offersService.acceptOffer(id);
  }

  @Put(':id/decline')
  @RequirePermissions('recruitment:write')
  decline(@Param('id') id: string) {
    return this.offersService.declineOffer(id);
  }

  @Delete(':id')
  @RequirePermissions('recruitment:write')
  remove(@Param('id') id: string) {
    return this.offersService.deleteOffer(id);
  }
}

@Controller('interviews')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class InterviewsController {
  constructor(private readonly offersService: OffersService) {}

  @Get()
  @RequirePermissions('recruitment:read')
  findAll(@Query('candidateId') candidateId?: string) {
    return this.offersService.findInterviews(candidateId);
  }

  @Post()
  @RequirePermissions('recruitment:write')
  create(@Body() dto: CreateInterviewDto) {
    return this.offersService.createInterview(dto);
  }

  @Put(':id')
  @RequirePermissions('recruitment:write')
  update(@Param('id') id: string, @Body() dto: UpdateInterviewDto) {
    return this.offersService.updateInterview(id, dto);
  }
}
