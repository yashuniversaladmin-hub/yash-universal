import {
  Body,
  Controller,
  Get,
  Header,
  HttpCode,
  Param,
  ParseIntPipe,
  Post,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../auth/auth.guard';
import { AuthenticatedUser } from '../auth/auth.types';
import { CurrentUser } from '../auth/current-user.decorator';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { CustomerAuthGuard } from '../customers/customer-auth.guard';
import { AuthenticatedCustomer } from '../customers/customer-auth.types';
import { CurrentCustomer } from '../customers/current-customer.decorator';
import { MembershipService } from './membership.service';
import { MembershipAdminService } from './membership-admin.service';
import {
  AdminAdjustPointsDto,
  CreateMembershipDto,
  CreateRewardDto,
  RedeemRewardDto,
  ReissueMembershipDto,
  UpdateLoyaltySettingsDto,
  UpdateMembershipStatusDto,
  UpdateRedemptionStatusDto,
  UpdateRewardDto,
  UpdateTierDto,
} from './dto/membership.dto';
import { AdminRole } from '@prisma/client';
import * as bwipjs from 'bwip-js';
import { Response } from 'express';
import { PgUuidPipe } from '../shared/uuid.validation';

@ApiTags('customer-membership')
@Controller('membership')
@UseGuards(CustomerAuthGuard)
@ApiCookieAuth('customer_access_token')
export class CustomerMembershipController {
  constructor(private readonly membership: MembershipService) {}

  @Get('me')
  @ApiOperation({ summary: 'Get the signed-in customer membership card and points balance' })
  getMe(@CurrentCustomer() customer: AuthenticatedCustomer) {
    return this.membership.getMyMembership(customer.sub);
  }

  @Get('tiers')
  listTiers() {
    return this.membership.listActiveTiers();
  }

  @Get('me/barcode.svg')
  @Header('Content-Type', 'image/svg+xml; charset=utf-8')
  @Header('Cache-Control', 'private, no-store')
  @ApiOperation({ summary: 'Render the signed-in customer membership Code 128 barcode as SVG' })
  async getBarcode(@CurrentCustomer() customer: AuthenticatedCustomer) {
    const barcode = await this.membership.getMyBarcode(customer.sub);
    return bwipjs.toSVG({
      bcid: 'code128',
      text: barcode,
      scale: 3,
      height: 14,
      includetext: true,
      textxalign: 'center',
      padding: 8,
    });
  }

  @Get('me/barcode.png')
  @ApiOperation({ summary: 'Render the signed-in customer membership Code 128 barcode as PNG' })
  async getBarcodePng(
    @CurrentCustomer() customer: AuthenticatedCustomer,
    @Res() response: Response,
  ) {
    const barcode = await this.membership.getMyBarcode(customer.sub);
    const image = await bwipjs.toBuffer({
      bcid: 'code128',
      text: barcode,
      scale: 3,
      height: 14,
      includetext: true,
      textxalign: 'center',
      padding: 8,
    });
    response.setHeader('Cache-Control', 'private, no-store');
    response.type('png').send(image);
  }
}

@ApiTags('customer-loyalty')
@Controller('loyalty')
@UseGuards(CustomerAuthGuard)
@ApiCookieAuth('customer_access_token')
export class CustomerLoyaltyController {
  constructor(private readonly membership: MembershipService) {}

  @Get('settings')
  getSettings() {
    return this.membership.getPublicSettings();
  }

  @Get('balance')
  getBalance(@CurrentCustomer() customer: AuthenticatedCustomer) {
    return this.membership.getBalance(customer.sub);
  }

  @Get('history')
  getHistory(
    @CurrentCustomer() customer: AuthenticatedCustomer,
    @Query('limit', new ParseIntPipe({ optional: true })) limit?: number,
  ) {
    return this.membership.getHistory(customer.sub, limit);
  }

  @Get('rewards')
  getRewards(@CurrentCustomer() customer: AuthenticatedCustomer) {
    return this.membership.getRewards(customer.sub);
  }

  @Get('leaderboard')
  getLeaderboard() {
    return this.membership.getLeaderboard();
  }

  @Post('redeem')
  @ApiOperation({ summary: 'Redeem points for an eligible discount or free-product reward' })
  redeem(
    @CurrentCustomer() customer: AuthenticatedCustomer,
    @Body() dto: RedeemRewardDto,
  ) {
    return this.membership.redeemReward(customer.sub, dto);
  }

  @Post('redemptions/:id/cancel')
  @HttpCode(200)
  cancel(
    @CurrentCustomer() customer: AuthenticatedCustomer,
    @Param('id', PgUuidPipe) id: string,
  ) {
    return this.membership.cancelRedemption(customer.sub, id);
  }
}

const membershipManagers = [AdminRole.SUPER_ADMIN, AdminRole.CATALOG_MANAGER];

@ApiTags('admin-membership')
@Controller('admin')
@UseGuards(AuthGuard, RolesGuard)
@ApiCookieAuth('access_token')
export class AdminMembershipController {
  constructor(private readonly admin: MembershipAdminService) {}

  @Get('memberships')
  @Roles(...membershipManagers)
  listMembers(@Query('search') search?: string) {
    return this.admin.listMembers(search);
  }

  @Get('memberships/:id')
  @Roles(...membershipManagers)
  getMember(@Param('id') id: string) {
    return this.admin.getMember(id);
  }

  @Get('membership-barcode/:barcode')
  @Roles(AdminRole.SUPER_ADMIN, AdminRole.CATALOG_MANAGER, AdminRole.WAREHOUSE_MANAGER)
  lookupBarcode(@Param('barcode') barcode: string) {
    return this.admin.lookupBarcode(barcode);
  }

  @Post('memberships')
  @Roles(...membershipManagers)
  createMembership(
    @Body() dto: CreateMembershipDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.admin.createForExistingCustomer(dto, user.sub);
  }

  @Post('memberships/:id/status')
  @Roles(...membershipManagers)
  updateStatus(
    @Param('id', PgUuidPipe) id: string,
    @Body() dto: UpdateMembershipStatusDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.admin.updateStatus(id, dto, user.sub);
  }

  @Post('memberships/:id/reissue')
  @Roles(...membershipManagers)
  reissue(
    @Param('id', PgUuidPipe) id: string,
    @Body() dto: ReissueMembershipDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.admin.reissueCard(id, dto, user.sub);
  }

  @Post('loyalty/adjustments')
  @Roles(AdminRole.SUPER_ADMIN)
  adjustPoints(
    @Body() dto: AdminAdjustPointsDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.admin.adjustPoints(dto, user.sub);
  }

  @Get('loyalty/settings')
  @Roles(...membershipManagers)
  getSettings() {
    return this.admin.getSettings();
  }

  @Post('loyalty/settings')
  @Roles(AdminRole.SUPER_ADMIN)
  updateSettings(
    @Body() dto: UpdateLoyaltySettingsDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.admin.updateSettings(dto, user.sub);
  }

  @Get('membership-tiers')
  @Roles(...membershipManagers)
  listTiers() {
    return this.admin.listTiers();
  }

  @Post('membership-tiers/:id')
  @Roles(AdminRole.SUPER_ADMIN)
  updateTier(
    @Param('id', PgUuidPipe) id: string,
    @Body() dto: UpdateTierDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.admin.updateTier(id, dto, user.sub);
  }

  @Get('loyalty/rewards')
  @Roles(...membershipManagers)
  listRewards() {
    return this.admin.listRewards();
  }

  @Post('loyalty/rewards')
  @Roles(AdminRole.SUPER_ADMIN)
  createReward(
    @Body() dto: CreateRewardDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.admin.createReward(dto, user.sub);
  }

  @Post('loyalty/rewards/:id')
  @Roles(AdminRole.SUPER_ADMIN)
  updateReward(
    @Param('id', PgUuidPipe) id: string,
    @Body() dto: UpdateRewardDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.admin.updateReward(id, dto, user.sub);
  }

  @Post('loyalty/redemptions/:id/status')
  @Roles(...membershipManagers)
  resolveRedemption(
    @Param('id', PgUuidPipe) id: string,
    @Body() dto: UpdateRedemptionStatusDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.admin.resolveRedemption(id, dto, user.sub);
  }

  @Get('loyalty/transactions')
  @Roles(...membershipManagers)
  listTransactions(@Query('limit', new ParseIntPipe({ optional: true })) limit?: number) {
    return this.admin.listTransactions(limit);
  }

  @Get('loyalty/redemptions')
  @Roles(...membershipManagers)
  listRedemptions(@Query('limit', new ParseIntPipe({ optional: true })) limit?: number) {
    return this.admin.listRedemptions(limit);
  }

  @Get('loyalty/reports')
  @Roles(...membershipManagers)
  getReport() {
    return this.admin.report();
  }

  @Get('loyalty/products')
  @Roles(...membershipManagers)
  listRewardProducts() {
    return this.admin.listRewardProducts();
  }
}
